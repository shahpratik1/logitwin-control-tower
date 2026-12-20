use sqlx::sqlite::SqlitePoolOptions;
use std::time::Duration;

pub type DatabasePool = sqlx::Pool<sqlx::Sqlite>;

pub async fn create_pool(database_url: &str) -> Result<DatabasePool, sqlx::Error> {
    SqlitePoolOptions::new()
        .max_connections(5)
        .acquire_timeout(Duration::from_secs(3))
        .connect(database_url)
        .await
}

pub async fn run_migrations(pool: &DatabasePool) -> Result<(), sqlx::Error> {
    sqlx::migrate!("./migrations").run(pool).await?;
    Ok(())
}