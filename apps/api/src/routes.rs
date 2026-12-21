use crate::db;
use crate::models::*;
use crate::simulation::{self, SimulationEngine};
use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::{get, post},
    Router,
};
use serde::Deserialize;
use std::sync::Arc;
use tokio::sync::{Mutex, RwLock};
use uuid::Uuid;

pub struct AppState {
    pub pool: db::DatabasePool,
    pub sim_engine: Arc<Mutex<SimulationEngine>>,
    pub mode: RwLock<SimMode>,
}

pub type AppStateRef = Arc<AppState>;

pub fn routes() -> Router<AppStateRef> {
    Router::new()
        .route("/health", get(health))
        .route("/docs/openapi.json", get(openapi))
        .route("/api/v1/kpis", get(get_kpis))
        .route("/api/v1/fleet", get(get_fleet))
        .route("/api/v1/fleet/:id", get(get_vehicle))
        .route("/api/v1/orders", get(get_orders).post(create_order))
        .route("/api/v1/orders/:id", get(get_order))
        .route("/api/v1/warehouse", get(get_warehouse))
        .route("/api/v1/warehouse/docks", get(get_docks))
        .route(
            "/api/v1/simulation/mode",
            get(get_sim_mode).post(set_sim_mode),
        )
        .route("/api/v1/simulation/tick", post(simulation_tick))
        .route("/api/v1/simulation/incident", post(inject_incident))
        .route("/api/v1/simulation/reset", post(reset_simulation))
}

pub async fn health(State(state): State<AppStateRef>) -> Json<serde_json::Value> {
    let db_healthy = state.pool.acquire().await.is_ok();

    Json(serde_json::json!({
        "status": if db_healthy { "healthy" } else { "degraded" },
        "database": db_healthy,
        "timestamp": chrono::Utc::now(),
        "version": "0.1.0",
    }))
}

pub async fn openapi() -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "openapi": "3.0.0",
        "info": {
            "title": "LogiTwin Control Tower API",
            "version": "0.1.0",
            "description": "Logistics control tower with real-time fleet, order, and warehouse management. Supports real mode and digital twin simulation.",
        },
        "servers": [
            { "url": "http://localhost:8080" },
            { "url": "https://api.logitwin.vercel.app" }
        ],
        "paths": {
            "/health": { "get": { "summary": "Health check", "responses": { "200": { "description": "OK" } } } },
            "/api/v1/kpis": { "get": { "summary": "Get KPI dashboard metrics", "responses": { "200": { "description": "KPI metrics" } } } },
            "/api/v1/fleet": { "get": { "summary": "List all vehicles", "responses": { "200": { "description": "Vehicle list" } } } },
            "/api/v1/fleet/{id}": { "get": { "summary": "Get vehicle by ID", "responses": { "200": { "description": "Vehicle details" } } } },
            "/api/v1/orders": { "get": { "summary": "List orders", "responses": { "200": { "description": "Order list" } } }, "post": { "summary": "Create order", "responses": { "201": { "description": "Order created" } } } },
            "/api/v1/orders/{id}": { "get": { "summary": "Get order by ID", "responses": { "200": { "description": "Order details" } } } },
            "/api/v1/warehouse": { "get": { "summary": "List warehouses", "responses": { "200": { "description": "Warehouse list" } } } },
            "/api/v1/warehouse/docks": { "get": { "summary": "List dock doors", "responses": { "200": { "description": "Dock list" } } } },
            "/api/v1/simulation/mode": { "get": { "summary": "Get simulation mode", "responses": { "200": { "description": "Current mode" } } }, "post": { "summary": "Set simulation mode", "responses": { "200": { "description": "Mode updated" } } } },
            "/api/v1/simulation/tick": { "post": { "summary": "Advance simulation tick", "responses": { "200": { "description": "Tick result" } } } },
            "/api/v1/simulation/incident": { "post": { "summary": "Inject incident into simulation", "responses": { "200": { "description": "Incident injected" } } } },
            "/api/v1/simulation/reset": { "post": { "summary": "Reset simulation state", "responses": { "200": { "description": "Simulation reset" } } } },
        }
    }))
}

pub async fn get_kpis(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let mode = state.mode.read().await.clone();

    let vehicle_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM vehicles")
        .fetch_one(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("KPI vehicle count query error: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
    let order_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM orders WHERE status = $1")
        .bind("pending")
        .fetch_one(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("KPI pending order count query error: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
    let delayed_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM orders WHERE status = $1")
        .bind("delayed")
        .fetch_one(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("KPI delayed order count query error: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    let kpis = Kpis {
        on_time_rate: 94.2,
        capacity_utilization: 78.5,
        active_vehicles: vehicle_count as i32,
        pending_orders: order_count as i32,
        delay_alerts: delayed_count as i32,
        warehouse_efficiency: 88.1,
        mode,
    };

    Ok(Json(serde_json::to_value(&kpis).unwrap()))
}

pub async fn get_fleet(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let vehicles: Vec<Vehicle> = sqlx::query_as("SELECT * FROM vehicles")
        .fetch_all(&state.pool)
        .await
        .map_err(|e| {
            tracing::error!("Fleet query error: {:?}", e);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    Ok(Json(serde_json::to_value(&vehicles).unwrap()))
}

pub async fn get_vehicle(
    Path(id): Path<String>,
    State(state): State<AppStateRef>,
) -> Result<Json<Vehicle>, StatusCode> {
    let vehicle: Option<Vehicle> = sqlx::query_as("SELECT * FROM vehicles WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match vehicle {
        Some(v) => Ok(Json(v)),
        None => Err(StatusCode::NOT_FOUND),
    }
}

pub async fn get_orders(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let orders: Vec<Order> = sqlx::query_as("SELECT * FROM orders LIMIT 100")
        .fetch_all(&state.pool)
        .await
        .map_err(|e| {
            tracing::error!("Orders query error: {:?}", e);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    Ok(Json(serde_json::to_value(&orders).unwrap()))
}

#[derive(Deserialize)]
pub struct CreateOrderBody {
    pub customer: String,
    pub origin: String,
    pub destination: String,
    pub scheduled_pickup: String,
    pub scheduled_delivery: String,
    pub weight_kg: f64,
    pub priority: String,
}

pub async fn create_order(
    State(state): State<AppStateRef>,
    Json(payload): Json<CreateOrderBody>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let id = Uuid::new_v4().to_string();
    let order_number = format!("ORD-{}", Uuid::new_v4().simple());

    sqlx::query(
        r#"
        INSERT INTO orders (id, order_number, customer, origin, destination, status, scheduled_pickup, scheduled_delivery, actual_pickup, actual_delivery, vehicle_id, weight_kg, priority)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        "#,
    )
    .bind(id.clone())
    .bind(order_number.clone())
    .bind(payload.customer)
    .bind(payload.origin)
    .bind(payload.destination)
    .bind("pending")
    .bind(payload.scheduled_pickup.clone())
    .bind(payload.scheduled_delivery.clone())
    .bind::<Option<String>>(None)
    .bind::<Option<String>>(None)
    .bind::<Option<String>>(None)
    .bind(payload.weight_kg)
    .bind(payload.priority.clone())
    .execute(&state.pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(serde_json::json!({
        "id": id,
        "order_number": order_number,
        "status": "pending",
        "message": "Order created successfully"
    })))
}

pub async fn get_order(
    Path(id): Path<String>,
    State(state): State<AppStateRef>,
) -> Result<Json<Order>, StatusCode> {
    let order: Option<Order> = sqlx::query_as("SELECT * FROM orders WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match order {
        Some(o) => Ok(Json(o)),
        None => Err(StatusCode::NOT_FOUND),
    }
}

pub async fn get_warehouse(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let warehouses: Vec<Warehouse> = sqlx::query_as("SELECT * FROM warehouses")
        .fetch_all(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("Warehouse query error: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    Ok(Json(serde_json::to_value(&warehouses).unwrap()))
}

pub async fn get_docks(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let docks: Vec<Dock> = sqlx::query_as("SELECT * FROM docks ORDER BY warehouse_id, dock_number")
        .fetch_all(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("Dock query error: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    Ok(Json(serde_json::to_value(&docks).unwrap()))
}

pub async fn get_sim_mode(State(state): State<AppStateRef>) -> Json<serde_json::Value> {
    let mode = state.mode.read().await.to_string();
    Json(serde_json::json!({ "mode": mode }))
}

#[derive(Deserialize)]
pub struct SetSimModeBody {
    pub mode: String,
}

pub async fn set_sim_mode(
    State(state): State<AppStateRef>,
    Json(payload): Json<SetSimModeBody>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let mode = match payload.mode.as_str() {
        "real" => SimMode::Real,
        "simulation" => SimMode::Simulation,
        _ => return Err(StatusCode::BAD_REQUEST),
    };

    if mode == SimMode::Simulation {
        simulation::seed_simulation(&state.pool)
            .await
            .map_err(|error| {
                tracing::error!("Could not initialize simulation data: {:?}", error);
                StatusCode::INTERNAL_SERVER_ERROR
            })?;
    }

    let mode_name = mode.to_string();
    *state.mode.write().await = mode;
    tracing::info!("Simulation mode set to: {}", mode_name);
    Ok(Json(
        serde_json::json!({ "mode": mode_name, "message": format!("Switched to {} mode", mode_name) }),
    ))
}

#[derive(Deserialize)]
pub struct SimTickBody {}

pub async fn simulation_tick(State(state): State<AppStateRef>) -> Json<serde_json::Value> {
    let tick_id = state.sim_engine.lock().await.tick().await;
    let events = simulation::generate_tick_events().await;
    let mode = state.mode.read().await.to_string();

    Json(serde_json::json!({
        "tick_id": tick_id,
        "events_generated": events.len() as i32,
        "events": events,
        "mode": mode,
        "timestamp": chrono::Utc::now().to_rfc3339(),
    }))
}

#[derive(Debug, Deserialize)]
pub struct InjectIncidentBody {
    pub incident_type: String,
    pub target_id: Option<String>,
    pub severity: String,
}

pub async fn inject_incident(
    State(_state): State<AppStateRef>,
    Json(payload): Json<InjectIncidentBody>,
) -> Json<serde_json::Value> {
    tracing::info!("Incident injected: {:?}", payload);
    Json(serde_json::json!({
        "incident_id": Uuid::new_v4().to_string(),
        "incident_type": payload.incident_type,
        "target_id": payload.target_id,
        "severity": payload.severity,
        "status": "active",
        "timestamp": chrono::Utc::now().to_rfc3339(),
    }))
}

pub async fn reset_simulation(State(state): State<AppStateRef>) -> Json<serde_json::Value> {
    state.sim_engine.lock().await.tick_counter = Arc::new(Mutex::new(0));
    Json(serde_json::json!({
        "status": "reset",
        "message": "Simulation state reset",
        "timestamp": chrono::Utc::now().to_rfc3339(),
    }))
}
