mod db;
mod models;
mod routes;
mod simulation;

use axum::{
    routing::{get, post},
    Router,
};
use std::net::SocketAddr;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("RUST_LOG").unwrap_or_else(|_| "logitwin_api=debug,tower_http=debug".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let database_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let redis_url = std::env::var("REDIS_URL").expect("REDIS_URL must be set");
    let mode = std::env::var("MODE").unwrap_or_else(|_| "real".to_string());

    let pool = db::create_pool(&database_url).await.expect("failed to create db pool");
    let redis_client = db::create_redis(&redis_url).expect("failed to create redis client");

    // Run migrations
    db::run_migrations(&pool).await.expect("failed to run migrations");

    // Seed mock data if in simulation mode
    if mode == "simulation" {
        simulation::seed_simulation(&pool).await.expect("failed to seed simulation");
    }

    let app = Router::new()
        // Health
        .route("/health", get(routes::health))
        // API docs
        .route("/docs/openapi.json", get(routes::openapi))
        // KPIs
        .route("/api/v1/kpis", get(routes::get_kpis))
        // Fleet
        .route("/api/v1/fleet", get(routes::get_fleet))
        .route("/api/v1/fleet/:id", get(routes::get_vehicle))
        // Orders
        .route("/api/v1/orders", get(routes::get_orders))
        .route("/api/v1/orders", post(routes::create_order))
        .route("/api/v1/orders/:id", get(routes::get_order))
        // Warehouse / WMS
        .route("/api/v1/warehouse", get(routes::get_warehouse))
        .route("/api/v1/warehouse/docks", get(routes::get_docks))
        // Simulation control
        .route("/api/v1/simulation/mode", get(routes::get_sim_mode))
        .route("/api/v1/simulation/mode", post(routes::set_sim_mode))
        .route("/api/v1/simulation/tick", post(routes::simulation_tick))
        .route("/api/v1/simulation/incident", post(routes::inject_incident))
        .route("/api/v1/simulation/reset", post(routes::reset_simulation))
        // WebSocket for live updates
        .route("/ws", axum::routing::get(routes::ws_handler))
        // CORS + state
        .layer(tower_http::cors::CorsLayer::permissive())
        .with_state(routes::AppState { pool, redis_client });

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!("listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}