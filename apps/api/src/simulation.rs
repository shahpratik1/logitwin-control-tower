use rand::prelude::*;
use sqlx::Pool;
use sqlx::Sqlite;
use uuid::Uuid;

pub async fn initialize_vehicle_state(pool: &Pool<Sqlite>) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        INSERT OR IGNORE INTO simulation_vehicle_state
            (vehicle_id, status, lat, lng, fuel_level, last_updated)
        SELECT id, status, lat, lng, fuel_level, COALESCE(last_updated, datetime('now'))
        FROM vehicles
        "#,
    )
    .execute(pool)
    .await?;
    Ok(())
}

pub fn next_vehicle_status(status: &str) -> Option<&'static str> {
    match status {
        "idle" => Some("en_route"),
        "en_route" => Some("loading"),
        "loading" => Some("unloading"),
        "unloading" => Some("idle"),
        _ => None,
    }
}

pub async fn seed_simulation(pool: &Pool<Sqlite>) -> Result<(), sqlx::Error> {
    let existing_records: i64 = sqlx::query_scalar(
        "SELECT (SELECT COUNT(*) FROM warehouses) + (SELECT COUNT(*) FROM vehicles) + (SELECT COUNT(*) FROM orders)",
    )
    .fetch_one(pool)
    .await?;

    if existing_records > 0 {
        tracing::info!(
            "Simulation seed skipped because the database already contains operational records"
        );
        return Ok(());
    }

    let mut rng = StdRng::from_entropy();

    // Seed warehouses
    let warehouses = vec![
        ("Hub Ulm", "Ulm, Germany", 500),
        ("Hub Bremen", "Bremen, Germany", 400),
        ("Hub Leipzig", "Leipzig, Germany", 350),
        ("Hub Katowice", "Katowice, Poland", 300),
    ];

    for (name, location, capacity) in warehouses {
        let id = Uuid::new_v4().to_string();
        let utilization_percent: i32 = rng.gen_range(40..90);
        let current_utilization = capacity * utilization_percent / 100;
        let status = if utilization_percent > 80 {
            "congested"
        } else {
            "normal"
        };

        sqlx::query(
            r#"
            INSERT INTO warehouses (id, name, location, capacity, current_utilization, status)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id.clone())
        .bind(name)
        .bind(location)
        .bind(capacity)
        .bind(current_utilization)
        .bind(status)
        .execute(pool)
        .await?;
    }

    // Seed vehicles
    let vehicle_types = ["Semi-Trailer", "Box Truck", "Refrigerated Truck", "Flatbed"];
    // Mostly vehicles on a trip, two idle out of twenty
    let statuses = [
        "en_route",
        "en_route",
        "loading",
        "en_route",
        "unloading",
        "en_route",
        "loading",
        "en_route",
        "unloading",
        "idle",
    ];

    let warehouse_ids: Vec<String> = sqlx::query_scalar("SELECT id FROM warehouses")
        .fetch_all(pool)
        .await?;

    // Fictional driver names for the demo fleet
    let drivers = [
        "Anna Becker",
        "Jonas Weber",
        "Piotr Nowak",
        "Lena Hoffmann",
        "Marek Zielinski",
        "Felix Wagner",
        "Katarzyna Wojcik",
        "Lukas Schmidt",
        "Sofia Keller",
        "Tomasz Kaminski",
        "Mia Schulz",
        "David Richter",
        "Agnieszka Lewandowska",
        "Paul Krause",
        "Elif Yilmaz",
        "Niklas Braun",
        "Julia Neumann",
        "Krzysztof Mazur",
        "Laura Fischer",
        "Emil Vogel",
    ];

    for (driver, &status) in drivers.into_iter().zip(statuses.iter().cycle()) {
        let id = Uuid::new_v4().to_string();
        let plate = format!("{}-{}", "SL", rng.gen_range(1000..9999));
        let vtype = vehicle_types.choose(&mut rng).unwrap().to_string();
        let lat = 48.0 + rng.gen_range(0.0..5.0);
        let lng = 8.0 + rng.gen_range(0.0..10.0);
        let fuel = rng.gen_range(30.0..100.0);
        // Idle vehicles have no trip, so no arrival time
        let eta = (status != "idle").then(|| {
            (chrono::Utc::now() + chrono::Duration::minutes(rng.gen_range(30..600))).to_rfc3339()
        });
        sqlx::query(
            r#"
            INSERT INTO vehicles (id, license_plate, vehicle_type, status, lat, lng, eta, current_order_id, driver_name, fuel_level, last_updated)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id.clone())
        .bind(plate)
        .bind(vtype)
        .bind(status)
        .bind(lat)
        .bind(lng)
        .bind(eta)
        .bind::<Option<String>>(None)
        .bind(driver)
        .bind(fuel)
        .bind(chrono::Utc::now().to_rfc3339())
        .execute(pool)
        .await?;
    }

    tracing::info!("Vehicles seeded: 20");

    // Seed docks
    for wh_id in &warehouse_ids {
        for dock_num in 1..=8 {
            let id = Uuid::new_v4().to_string();
            let status = if rng.gen_bool(0.3) {
                "occupied"
            } else {
                "available"
            };

            sqlx::query(
                r#"
                INSERT INTO docks (id, warehouse_id, dock_number, status, current_order_id)
                VALUES ($1, $2, $3, $4, $5)
                ON CONFLICT DO NOTHING
                "#,
            )
            .bind(id.clone())
            .bind(wh_id.clone())
            .bind(dock_num)
            .bind(status)
            .bind::<Option<String>>(None)
            .execute(pool)
            .await?;
        }
    }

    // Seed orders
    let customers = [
        "BMW Group",
        "Mercedes-Benz",
        "Volkswagen",
        "Siemens",
        "Bosch",
        "Schaeffler",
        "ZF Friedrichshafen",
        "Continental",
    ];
    let origins = ["Ulm", "Stuttgart", "Munich", "Bremen", "Katowice"];
    let destinations = ["Berlin", "Hamburg", "Frankfurt", "Nuremberg", "Dresden"];
    let order_statuses = ["pending", "assigned", "in_transit", "delivered", "delayed"];
    let priorities = ["low", "normal", "high", "express"];

    for i in 0..50 {
        let id = Uuid::new_v4().to_string();
        let order_number = format!("ORD-{:04}", i + 1);
        let customer = customers.choose(&mut rng).unwrap().to_string();
        let origin = origins.choose(&mut rng).unwrap().to_string();
        let dest = destinations.choose(&mut rng).unwrap().to_string();
        let status = *order_statuses.choose(&mut rng).unwrap();
        let scheduled_pickup = chrono::Utc::now() + chrono::Duration::hours(rng.gen_range(0..48));
        let scheduled_delivery = scheduled_pickup + chrono::Duration::hours(rng.gen_range(12..72));
        let weight = rng.gen_range(500.0..25000.0);
        let priority = *priorities.choose(&mut rng).unwrap();

        sqlx::query(
            r#"
            INSERT INTO orders (id, order_number, customer, origin, destination, status, scheduled_pickup, scheduled_delivery, actual_pickup, actual_delivery, vehicle_id, weight_kg, priority)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id.clone())
        .bind(order_number)
        .bind(customer)
        .bind(origin)
        .bind(dest)
        .bind(status)
        .bind(scheduled_pickup.to_rfc3339())
        .bind(scheduled_delivery.to_rfc3339())
        .bind::<Option<String>>(None)
        .bind::<Option<String>>(None)
        .bind::<Option<String>>(None)
        .bind(weight)
        .bind(priority)
        .execute(pool)
        .await?;
    }

    tracing::info!("Simulation seed data inserted");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{initialize_vehicle_state, next_vehicle_status};
    use crate::db;
    use sqlx::sqlite::SqlitePoolOptions;

    #[test]
    fn cycles_vehicle_statuses_in_operational_order() {
        assert_eq!(next_vehicle_status("idle"), Some("en_route"));
        assert_eq!(next_vehicle_status("en_route"), Some("loading"));
        assert_eq!(next_vehicle_status("loading"), Some("unloading"));
        assert_eq!(next_vehicle_status("unloading"), Some("idle"));
        assert_eq!(next_vehicle_status("maintenance"), None);
    }

    #[tokio::test]
    async fn seeded_fleet_has_drivers_and_arrival_times() {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .expect("in-memory database should open");
        db::run_migrations(&pool)
            .await
            .expect("schema migrations should succeed");
        super::seed_simulation(&pool)
            .await
            .expect("seed should succeed");

        let incomplete: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM vehicles WHERE driver_name IS NULL OR (eta IS NULL AND status <> 'idle')",
        )
        .fetch_one(&pool)
        .await
        .expect("fleet should be queryable");

        assert_eq!(incomplete, 0);
    }

    #[tokio::test]
    async fn simulation_state_changes_do_not_mutate_operational_fleet() {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .expect("in-memory database should open");
        db::run_migrations(&pool)
            .await
            .expect("schema migrations should succeed");
        sqlx::query(
            r#"
            INSERT INTO vehicles
                (id, license_plate, vehicle_type, status, lat, lng, fuel_level, last_updated)
            VALUES ('vehicle-test', 'TEST-001', 'Box Truck', 'idle', 48.5, 9.5, 80, 'baseline')
            "#,
        )
        .execute(&pool)
        .await
        .expect("test vehicle should be inserted");

        initialize_vehicle_state(&pool)
            .await
            .expect("simulation state should be initialized");
        sqlx::query(
            "UPDATE simulation_vehicle_state SET status = 'en_route', lat = 48.6 WHERE vehicle_id = 'vehicle-test'",
        )
        .execute(&pool)
        .await
        .expect("simulation state should be mutable");

        let operational_status: String =
            sqlx::query_scalar("SELECT status FROM vehicles WHERE id = 'vehicle-test'")
                .fetch_one(&pool)
                .await
                .expect("operational vehicle should remain available");
        let simulated_status: String = sqlx::query_scalar(
            "SELECT status FROM simulation_vehicle_state WHERE vehicle_id = 'vehicle-test'",
        )
        .fetch_one(&pool)
        .await
        .expect("simulated vehicle should be available");

        assert_eq!(operational_status, "idle");
        assert_eq!(simulated_status, "en_route");
    }
}
