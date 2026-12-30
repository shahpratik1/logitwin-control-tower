mod db;
mod environment;
mod models;
mod routes;
mod simulation;

use std::net::SocketAddr;
use std::str::FromStr;
use std::sync::Arc;
use tokio::sync::RwLock;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("RUST_LOG")
                .unwrap_or_else(|_| "logitwin_api=debug,tower_http=debug".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let database_url = std::env::var("DATABASE_URL").unwrap_or_else(|_| "logitwin.db".to_string());
    let mode_name = std::env::var("MODE").unwrap_or_else(|_| "real".to_string());
    let mode = models::SimMode::from_str(&mode_name)
        .unwrap_or_else(|error| panic!("invalid MODE configuration: {error}"));

    let pool = db::create_pool(&database_url)
        .await
        .expect("failed to create db pool");

    // Run migrations
    db::run_migrations(&pool)
        .await
        .expect("failed to run migrations");

    // Seed mock data if in simulation mode
    if mode == models::SimMode::Simulation {
        simulation::seed_simulation(&pool)
            .await
            .expect("failed to seed simulation");
        simulation::initialize_vehicle_state(&pool)
            .await
            .expect("failed to initialize simulated fleet state");
    }

    let app = routes::routes()
        .layer(tower_http::cors::CorsLayer::permissive())
        .with_state(Arc::new(routes::AppState {
            pool,
            mode: RwLock::new(mode),
            environment: RwLock::new(environment::EnvironmentState::default()),
        }));

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!("listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
