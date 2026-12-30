use crate::db;
use crate::environment::{EnvironmentState, Snapshot};
use crate::models::*;
use crate::simulation;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::{get, patch, post},
    Router,
};
use serde::Deserialize;
use sqlx::{Sqlite, Transaction};
use std::sync::Arc;
use tokio::sync::RwLock;
use uuid::Uuid;

pub struct AppState {
    pub pool: db::DatabasePool,
    pub mode: RwLock<SimMode>,
    pub environment: RwLock<EnvironmentState>,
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
        .route("/api/v1/innovation", get(get_innovation))
        .route("/api/v1/environment", get(get_environment))
        .route("/api/v1/environment/door", post(set_environment_door))
        .route("/api/v1/environment/advance", post(advance_environment))
        .route("/api/v1/environment/reset", post(reset_environment))
        .route(
            "/api/v1/innovation/assessments",
            post(create_innovation_assessment),
        )
        .route(
            "/api/v1/innovation/assessments/:id",
            patch(update_innovation_assessment),
        )
        .route(
            "/api/v1/simulation/mode",
            get(get_sim_mode).post(set_sim_mode),
        )
        .route("/api/v1/simulation/events", get(get_simulation_events))
        .route("/api/v1/simulation/tick", post(simulation_tick))
        .route("/api/v1/simulation/incident", post(inject_incident))
        .route("/api/v1/simulation/reset", post(reset_simulation))
}

#[derive(Deserialize)]
pub struct DoorRequest {
    pub open: bool,
}

pub async fn get_environment(State(state): State<AppStateRef>) -> Json<Snapshot> {
    Json(state.environment.read().await.snapshot())
}

async fn change_environment(
    state: AppStateRef,
    change: impl FnOnce(&mut EnvironmentState),
) -> Result<Json<Snapshot>, StatusCode> {
    if *state.mode.read().await != SimMode::Simulation {
        return Err(StatusCode::CONFLICT);
    }
    let mut environment = state.environment.write().await;
    change(&mut environment);
    Ok(Json(environment.snapshot()))
}

pub async fn set_environment_door(
    State(state): State<AppStateRef>,
    Json(payload): Json<DoorRequest>,
) -> Result<Json<Snapshot>, StatusCode> {
    change_environment(state, |environment| environment.set_door(payload.open)).await
}

pub async fn advance_environment(
    State(state): State<AppStateRef>,
) -> Result<Json<Snapshot>, StatusCode> {
    change_environment(state, EnvironmentState::advance).await
}

pub async fn reset_environment(
    State(state): State<AppStateRef>,
) -> Result<Json<Snapshot>, StatusCode> {
    change_environment(state, |environment| {
        *environment = EnvironmentState::default()
    })
    .await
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
            { "url": "http://localhost:8080" }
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
            "/api/v1/innovation": { "get": { "summary": "Get site metrics and innovation assessments", "responses": { "200": { "description": "Innovation workbench data" } } } },
            "/api/v1/innovation/assessments": { "post": { "summary": "Create a site-linked innovation assessment", "responses": { "201": { "description": "Assessment queued for screening" } } } },
            "/api/v1/innovation/assessments/{id}": { "patch": { "summary": "Update assessment screening decision", "responses": { "200": { "description": "Assessment status updated" } } } },
            "/api/v1/simulation/mode": { "get": { "summary": "Get simulation mode", "responses": { "200": { "description": "Current mode" } } }, "post": { "summary": "Set simulation mode", "responses": { "200": { "description": "Mode updated" } } } },
            "/api/v1/simulation/events": { "get": { "summary": "Get persisted simulation scenario events", "responses": { "200": { "description": "Scenario event history" } } } },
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
    let mode = state.mode.read().await.clone();
    let query = if mode == SimMode::Simulation {
        r#"
        SELECT v.id, v.license_plate, v.vehicle_type,
            COALESCE(s.status, v.status) AS status,
            COALESCE(s.lat, v.lat) AS lat,
            COALESCE(s.lng, v.lng) AS lng,
            v.eta, v.current_order_id, v.driver_name,
            COALESCE(s.fuel_level, v.fuel_level) AS fuel_level,
            COALESCE(s.last_updated, v.last_updated) AS last_updated
        FROM vehicles v
        LEFT JOIN simulation_vehicle_state s ON s.vehicle_id = v.id
        ORDER BY v.id
        "#
    } else {
        "SELECT * FROM vehicles ORDER BY id"
    };
    let vehicles: Vec<Vehicle> =
        sqlx::query_as(query)
            .fetch_all(&state.pool)
            .await
            .map_err(|error| {
                tracing::error!("Fleet query error: {:?}", error);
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

pub async fn get_innovation(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let sites: Vec<InnovationSite> = sqlx::query_as(
        r#"
        SELECT w.id, w.name, w.location, w.capacity, w.current_utilization,
            CASE WHEN w.capacity > 0
                THEN CAST(ROUND(100.0 * w.current_utilization / w.capacity) AS INTEGER)
                ELSE 0
            END AS utilization_percent,
            COUNT(CASE WHEN d.status = 'available' THEN 1 END) AS available_docks
        FROM warehouses w
        LEFT JOIN docks d ON d.warehouse_id = w.id
        GROUP BY w.id, w.name, w.location, w.capacity, w.current_utilization
        ORDER BY w.name
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|error| {
        tracing::error!("Innovation site query error: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    let assessments: Vec<InnovationAssessment> = sqlx::query_as(
        r#"
        SELECT a.id, a.initiative, a.warehouse_id, w.name AS warehouse_name,
            a.details, a.status, a.created_at, a.updated_at
        FROM innovation_assessments a
        LEFT JOIN warehouses w ON w.id = a.warehouse_id
        ORDER BY a.created_at DESC, a.rowid DESC
        LIMIT 50
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|error| {
        tracing::error!("Innovation assessment query error: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok(Json(serde_json::json!({
        "sites": sites,
        "assessments": assessments,
    })))
}

#[derive(Debug, Deserialize)]
pub struct CreateInnovationAssessmentBody {
    pub initiative: String,
    pub warehouse_id: String,
    pub details: String,
}

pub async fn create_innovation_assessment(
    State(state): State<AppStateRef>,
    Json(payload): Json<CreateInnovationAssessmentBody>,
) -> Result<(StatusCode, Json<serde_json::Value>), StatusCode> {
    if !matches!(
        payload.initiative.as_str(),
        "robotics" | "additive_manufacturing"
    ) {
        return Err(StatusCode::BAD_REQUEST);
    }

    let details = payload.details.trim();
    if details.chars().count() < 4 || details.chars().count() > 500 {
        return Err(StatusCode::BAD_REQUEST);
    }

    let warehouse_exists: bool =
        sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM warehouses WHERE id = $1)")
            .bind(&payload.warehouse_id)
            .fetch_one(&state.pool)
            .await
            .map_err(|error| {
                tracing::error!("Innovation warehouse validation error: {:?}", error);
                StatusCode::INTERNAL_SERVER_ERROR
            })?;
    if !warehouse_exists {
        return Err(StatusCode::NOT_FOUND);
    }

    let id = Uuid::new_v4().to_string();
    let created_at = chrono::Utc::now().to_rfc3339();
    sqlx::query(
        r#"
        INSERT INTO innovation_assessments
            (id, initiative, warehouse_id, details, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, 'screening', $5, $5)
        "#,
    )
    .bind(&id)
    .bind(&payload.initiative)
    .bind(&payload.warehouse_id)
    .bind(details)
    .bind(&created_at)
    .execute(&state.pool)
    .await
    .map_err(|error| {
        tracing::error!("Innovation assessment insert error: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok((
        StatusCode::CREATED,
        Json(serde_json::json!({
            "id": id,
            "initiative": payload.initiative,
            "warehouse_id": payload.warehouse_id,
            "details": details,
            "status": "screening",
            "created_at": created_at,
            "updated_at": created_at,
        })),
    ))
}

#[derive(Debug, Deserialize)]
pub struct UpdateInnovationAssessmentBody {
    pub status: String,
}

pub async fn update_innovation_assessment(
    State(state): State<AppStateRef>,
    Path(id): Path<String>,
    Json(payload): Json<UpdateInnovationAssessmentBody>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    if !matches!(
        payload.status.as_str(),
        "screening" | "approved" | "declined"
    ) {
        return Err(StatusCode::BAD_REQUEST);
    }

    let updated_at = chrono::Utc::now().to_rfc3339();
    let result =
        sqlx::query("UPDATE innovation_assessments SET status = $1, updated_at = $2 WHERE id = $3")
            .bind(&payload.status)
            .bind(&updated_at)
            .bind(&id)
            .execute(&state.pool)
            .await
            .map_err(|error| {
                tracing::error!("Innovation assessment update error: {:?}", error);
                StatusCode::INTERNAL_SERVER_ERROR
            })?;
    if result.rows_affected() == 0 {
        return Err(StatusCode::NOT_FOUND);
    }

    Ok(Json(serde_json::json!({
        "id": id,
        "status": payload.status,
        "updated_at": updated_at,
    })))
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
        simulation::initialize_vehicle_state(&state.pool)
            .await
            .map_err(|error| {
                tracing::error!("Could not initialize simulated fleet state: {:?}", error);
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

#[derive(Debug, sqlx::FromRow)]
struct SimVehicleState {
    vehicle_id: String,
    license_plate: String,
    status: String,
    lat: f64,
    lng: f64,
    fuel_level: f64,
}

#[allow(clippy::too_many_arguments)]
async fn insert_simulation_event(
    tx: &mut Transaction<'_, Sqlite>,
    tick_id: Option<i64>,
    event_type: &str,
    message: &str,
    entity_type: Option<&str>,
    entity_id: Option<&str>,
    details: Option<&str>,
    created_at: &str,
) -> Result<String, sqlx::Error> {
    let id = Uuid::new_v4().to_string();
    sqlx::query(
        r#"
        INSERT INTO simulation_events
            (id, tick_id, event_type, message, entity_type, entity_id, details, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        "#,
    )
    .bind(&id)
    .bind(tick_id)
    .bind(event_type)
    .bind(message)
    .bind(entity_type)
    .bind(entity_id)
    .bind(details)
    .bind(created_at)
    .execute(&mut **tx)
    .await?;
    Ok(id)
}

pub async fn simulation_tick(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    if state.mode.read().await.clone() != SimMode::Simulation {
        return Err(StatusCode::CONFLICT);
    }

    simulation::initialize_vehicle_state(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("Could not initialize simulated fleet state: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    let mut tx = state.pool.begin().await.map_err(|error| {
        tracing::error!("Could not start simulation tick transaction: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    let tick_id: i64 =
        sqlx::query_scalar("SELECT COALESCE(MAX(tick_id), 0) + 1 FROM simulation_events")
            .fetch_one(&mut *tx)
            .await
            .map_err(|error| {
                tracing::error!("Could not read simulation tick counter: {:?}", error);
                StatusCode::INTERNAL_SERVER_ERROR
            })?;
    let movable_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM simulation_vehicle_state WHERE status IN ('idle', 'en_route', 'loading', 'unloading')",
    )
    .fetch_one(&mut *tx)
    .await
    .map_err(|error| {
        tracing::error!("Could not count movable simulated vehicles: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    let timestamp = chrono::Utc::now().to_rfc3339();

    let event_message = if movable_count == 0 {
        "No movable vehicles are available in this scenario.".to_string()
    } else {
        let offset = (tick_id - 1) % movable_count;
        let vehicle: SimVehicleState = sqlx::query_as(
            r#"
            SELECT s.vehicle_id, v.license_plate, s.status, s.lat, s.lng, s.fuel_level
            FROM simulation_vehicle_state s
            JOIN vehicles v ON v.id = s.vehicle_id
            WHERE s.status IN ('idle', 'en_route', 'loading', 'unloading')
            ORDER BY s.vehicle_id
            LIMIT 1 OFFSET $1
            "#,
        )
        .bind(offset)
        .fetch_one(&mut *tx)
        .await
        .map_err(|error| {
            tracing::error!("Could not select simulated vehicle: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

        let status = simulation::next_vehicle_status(&vehicle.status).ok_or_else(|| {
            tracing::error!("Unexpected simulated vehicle status: {}", vehicle.status);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
        let latitude_delta = if vehicle.lat > 52.8 { -0.004 } else { 0.004 };
        let longitude_delta = if vehicle.lng > 17.5 { -0.006 } else { 0.006 };
        let lat = (vehicle.lat + latitude_delta).clamp(47.0, 55.5);
        let lng = (vehicle.lng + longitude_delta).clamp(5.0, 20.0);
        let fuel_level = (vehicle.fuel_level - 0.1).max(0.0);

        sqlx::query(
            r#"
            UPDATE simulation_vehicle_state
            SET status = $1, lat = $2, lng = $3, fuel_level = $4, last_updated = $5
            WHERE vehicle_id = $6
            "#,
        )
        .bind(status)
        .bind(lat)
        .bind(lng)
        .bind(fuel_level)
        .bind(&timestamp)
        .bind(&vehicle.vehicle_id)
        .execute(&mut *tx)
        .await
        .map_err(|error| {
            tracing::error!("Could not advance simulated vehicle: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

        let message = format!(
            "{} moved to {:.4}, {:.4}; status {} → {}.",
            vehicle.license_plate, lat, lng, vehicle.status, status
        );
        let details = serde_json::json!({
            "lat": lat,
            "lng": lng,
            "fuel_level": fuel_level,
            "status": status,
        })
        .to_string();
        insert_simulation_event(
            &mut tx,
            Some(tick_id),
            "vehicle_moved",
            &message,
            Some("vehicle"),
            Some(&vehicle.vehicle_id),
            Some(&details),
            &timestamp,
        )
        .await
        .map_err(|error| {
            tracing::error!("Could not record simulation tick event: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
        message
    };

    if movable_count == 0 {
        insert_simulation_event(
            &mut tx,
            Some(tick_id),
            "scenario_idle",
            &event_message,
            None,
            None,
            None,
            &timestamp,
        )
        .await
        .map_err(|error| {
            tracing::error!("Could not record empty simulation tick: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
    }

    tx.commit().await.map_err(|error| {
        tracing::error!("Could not commit simulation tick: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok(Json(serde_json::json!({
        "tick_id": tick_id,
        "events_generated": 1,
        "events": [event_message],
        "mode": "simulation",
        "timestamp": timestamp,
    })))
}

#[derive(Debug, Deserialize)]
pub struct InjectIncidentBody {
    pub incident_type: String,
    pub target_id: Option<String>,
    pub severity: String,
}

pub async fn inject_incident(
    State(state): State<AppStateRef>,
    Json(payload): Json<InjectIncidentBody>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    if state.mode.read().await.clone() != SimMode::Simulation {
        return Err(StatusCode::CONFLICT);
    }
    if !matches!(
        payload.incident_type.as_str(),
        "traffic_delay" | "vehicle_breakdown" | "weather_disruption" | "port_congestion"
    ) || !matches!(payload.severity.as_str(), "low" | "medium" | "high")
    {
        return Err(StatusCode::BAD_REQUEST);
    }

    simulation::initialize_vehicle_state(&state.pool)
        .await
        .map_err(|error| {
            tracing::error!("Could not initialize simulated fleet state: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

    let mut tx = state.pool.begin().await.map_err(|error| {
        tracing::error!("Could not start incident transaction: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    let timestamp = chrono::Utc::now().to_rfc3339();
    let vehicle = if payload.incident_type == "vehicle_breakdown" {
        let vehicle: Option<SimVehicleState> = if let Some(target_id) = &payload.target_id {
            sqlx::query_as(
                r#"
                SELECT s.vehicle_id, v.license_plate, s.status, s.lat, s.lng, s.fuel_level
                FROM simulation_vehicle_state s
                JOIN vehicles v ON v.id = s.vehicle_id
                WHERE s.vehicle_id = $1
                "#,
            )
            .bind(target_id)
            .fetch_optional(&mut *tx)
            .await
        } else {
            sqlx::query_as(
                r#"
                SELECT s.vehicle_id, v.license_plate, s.status, s.lat, s.lng, s.fuel_level
                FROM simulation_vehicle_state s
                JOIN vehicles v ON v.id = s.vehicle_id
                WHERE s.status IN ('idle', 'en_route', 'loading', 'unloading')
                ORDER BY s.vehicle_id
                LIMIT 1
                "#,
            )
            .fetch_optional(&mut *tx)
            .await
        }
        .map_err(|error| {
            tracing::error!("Could not select simulated breakdown target: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

        let vehicle = vehicle.ok_or(StatusCode::NOT_FOUND)?;
        sqlx::query(
            "UPDATE simulation_vehicle_state SET status = 'maintenance', last_updated = $1 WHERE vehicle_id = $2",
        )
        .bind(&timestamp)
        .bind(&vehicle.vehicle_id)
        .execute(&mut *tx)
        .await
        .map_err(|error| {
            tracing::error!("Could not simulate vehicle breakdown: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
        Some(vehicle)
    } else {
        None
    };

    let message = if let Some(vehicle) = &vehicle {
        format!(
            "{} marked for maintenance in the simulated scenario.",
            vehicle.license_plate
        )
    } else {
        format!(
            "{} ({} severity) added to the simulated scenario.",
            payload.incident_type, payload.severity
        )
    };
    let details = serde_json::json!({
        "incident_type": payload.incident_type,
        "severity": payload.severity,
        "target_id": vehicle.as_ref().map(|vehicle| vehicle.vehicle_id.as_str())
            .or(payload.target_id.as_deref()),
    })
    .to_string();
    let event_id = insert_simulation_event(
        &mut tx,
        None,
        if vehicle.is_some() {
            "vehicle_breakdown"
        } else {
            "incident_injected"
        },
        &message,
        vehicle.as_ref().map(|_| "vehicle"),
        vehicle.as_ref().map(|vehicle| vehicle.vehicle_id.as_str()),
        Some(&details),
        &timestamp,
    )
    .await
    .map_err(|error| {
        tracing::error!("Could not record simulation incident: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    tx.commit().await.map_err(|error| {
        tracing::error!("Could not commit simulation incident: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok(Json(serde_json::json!({
        "incident_id": event_id,
        "incident_type": payload.incident_type,
        "target_id": vehicle.as_ref().map(|vehicle| vehicle.vehicle_id.as_str())
            .or(payload.target_id.as_deref()),
        "severity": payload.severity,
        "status": "active",
        "message": message,
        "timestamp": timestamp,
    })))
}

pub async fn get_simulation_events(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    let events: Vec<SimulationEvent> = sqlx::query_as(
        r#"
        SELECT id, tick_id, event_type, message, entity_type, entity_id, details, created_at
        FROM simulation_events
        ORDER BY rowid DESC
        LIMIT 50
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|error| {
        tracing::error!("Could not load simulation events: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok(Json(serde_json::to_value(events).unwrap()))
}

pub async fn reset_simulation(
    State(state): State<AppStateRef>,
) -> Result<Json<serde_json::Value>, StatusCode> {
    if state.mode.read().await.clone() != SimMode::Simulation {
        return Err(StatusCode::CONFLICT);
    }

    let mut tx = state.pool.begin().await.map_err(|error| {
        tracing::error!("Could not start simulation reset transaction: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    sqlx::query("DELETE FROM simulation_vehicle_state")
        .execute(&mut *tx)
        .await
        .map_err(|error| {
            tracing::error!("Could not reset simulated vehicle state: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
    sqlx::query("DELETE FROM simulation_events")
        .execute(&mut *tx)
        .await
        .map_err(|error| {
            tracing::error!("Could not clear simulation event history: {:?}", error);
            StatusCode::INTERNAL_SERVER_ERROR
        })?;
    tx.commit().await.map_err(|error| {
        tracing::error!("Could not commit simulation reset: {:?}", error);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok(Json(serde_json::json!({
        "status": "reset",
        "message": "Simulated fleet restored to operational records and event history cleared.",
        "timestamp": chrono::Utc::now().to_rfc3339(),
    })))
}
