use sqlx::postgres::PgPoolOptions;
use std::time::Duration;

pub type DatabasePool = sqlx::Pool<sqlx::Postgres>;

pub async fn create_pool(database_url: &str) -> Result<DatabasePool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(10)
        .acquire_timeout(Duration::from_secs(3))
        .connect(database_url)
        .await
}

pub fn create_redis(redis_url: &str) -> Result<redis::Client, redis::RedisError> {
    redis::Client::open(redis_url)
}

pub async fn run_migrations(pool: &DatabasePool) -> Result<(), sqlx::Error> {
    sqlx::migrate!("./migrations").run(pool).await?;
    Ok(())
}