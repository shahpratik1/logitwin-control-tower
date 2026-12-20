use crate::models::*;
use chrono::{DateTime, Utc};
use rand::prelude::*;
use sqlx::Pool;
use sqlx::Postgres;
use std::sync::Arc;
use tokio::sync::Mutex;

pub struct SimulationEngine {
    pub tick_counter: Arc<Mutex<u64>>,
}

impl SimulationEngine {
    pub fn new() -> Self {
        Self {
            tick_counter: Arc::new(Mutex::new(0)),
        }
    }

    pub async fn tick(&self) -> u64 {
        let mut counter = self.tick_counter.lock().await;
        *counter += 1;
        *counter
    }
}

impl Default for SimulationEngine {
    fn default() -> Self {
        Self::new()
    }
}

pub async fn generate_tick_events() -> Vec<String> {
    let mut rng = thread_rng();
    let mut events = Vec::new();

    let event_types = [
        "VehicleEnRoute",
        "OrderPickedUp",
        "OrderDelivered",
        "DelayAlert",
        "DockAvailable",
        "FuelLow",

pub async fn seed_simulation(pool: &Pool<Postgres>) -> Result<(), sqlx::Error> {
    let mut rng = thread_rng();

    // Seed warehouses
    let warehouses = vec![
        ("Seifert Hub Ulm", "Ulm, Germany", 500),
        ("Seifert Hub Bremen", "Bremen, Germany", 400),
        ("Seifert Hub Leipzig", "Leipzig, Germany", 350),
        ("Seifert Hub Katowice", "Katowice, Poland", 300),
    ];

    for (name, location, capacity) in warehouses {
        let id = Uuid::new_v4();
        let utilization: i32 = rng.gen_range(40..90);
        let status = if utilization > 80 {
            WarehouseStatus::Congested
        } else {
            WarehouseStatus::Normal
        };

        sqlx::query(
            r#"
            INSERT INTO warehouses (id, name, location, capacity, current_utilization, status)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id)
        .bind(name)
        .bind(location)
        .bind(capacity)
        .bind(utilization)
        .bind(status.to_string())
        .execute(pool)
        .await?;
    }

    // Seed vehicles
    let vehicle_types = ["Semi-Trailer", "Box Truck", "Refrigerated Truck", "Flatbed"];
    let statuses = [
        VehicleStatus::Idle,
        VehicleStatus::EnRoute,
        VehicleStatus::Loading,
        VehicleStatus::Unloading,
    ];

    let warehouse_ids: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM warehouses")
        .fetch_all(pool)
        .await?;

    for i in 0..20 {
        let id = Uuid::new_v4();
        let plate = format!("{}-{}", "SL", rng.gen_range(1000..9999));
        let vtype = vehicle_types.choose(&mut rng).unwrap().to_string();
        let status = statuses.choose(&mut rng).unwrap().clone();
        let lat = 48.0 + rng.gen_range(0.0..5.0);
        let lng = 8.0 + rng.gen_range(0.0..10.0);
        let fuel = rng.gen_range(30.0..100.0);
        let wh_id = warehouse_ids.choose(&mut rng).copied();

        sqlx::query(
            r#"
            INSERT INTO vehicles (id, license_plate, vehicle_type, status, lat, lng, eta, current_order_id, driver_name, fuel_level, last_updated)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id)
        .bind(plate)
        .bind(vtype)
        .bind(status.to_string())
        .bind(lat)
        .bind(lng)
        .bind::<Option<DateTime<Utc>>>(None)
        .bind::<Option<Uuid>>(None)
        .bind::<Option<String>>(None)
        .bind(fuel)
        .bind(Utc::now())
        .execute(pool)
        .await?;
    }

    tracing::info!("Vehicles seeded: {}", warehouse_ids.len());
    Ok(())
}
    ];


    // Seed docks
    for wh_id in &warehouse_ids {
        for dock_num in 1..=8 {
            let id = Uuid::new_v4();
            let status = if rng.gen_bool(0.3) {
                DockStatus::Occupied
            } else {
                DockStatus::Available
            };

            sqlx::query(
                r#"
                INSERT INTO docks (id, warehouse_id, dock_number, status, current_order_id)
                VALUES ($1, $2, $3, $4, $5)
                ON CONFLICT DO NOTHING
                "#,
            )
            .bind(id)
            .bind(wh_id)
            .bind(dock_num)
            .bind(status.to_string())
            .bind::<Option<Uuid>>(None)
            .execute(pool)
            .await?;
        }
    }

    // Seed orders
    let customers = [
        "BMW Group", "Mercedes-Benz", "Volkswagen", "Siemens", "Bosch",
        "Schaeffler", "ZF Friedrichshafen", "Continental",
    ];
    let origins = ["Ulm", "Stuttgart", "Munich", "Bremen", "Katowice"];
    let destinations = ["Berlin", "Hamburg", "Frankfurt", "Nuremberg", "Dresden"];
    let order_statuses = [
        OrderStatus::Pending,
        OrderStatus::Assigned,
        OrderStatus::InTransit,
        OrderStatus::Delivered,
    ];
    let priorities = [Priority::Low, Priority::Normal, Priority::High, Priority::Express];

    for i in 0..50 {
        let id = Uuid::new_v4();
        let order_number = format!("ORD-{:04}", i + 1);
        let customer = customers.choose(&mut rng).unwrap().to_string();
        let origin = origins.choose(&mut rng).unwrap().to_string();
        let dest = destinations.choose(&mut rng).unwrap().to_string();
        let status = order_statuses.choose(&mut rng).unwrap().clone();
        let scheduled_pickup = Utc::now() + chrono::Duration::hours(rng.gen_range(0..48));
        let scheduled_delivery = scheduled_pickup + chrono::Duration::hours(rng.gen_range(12..72));
        let weight = rng.gen_range(500.0..25000.0);
        let priority = priorities.choose(&mut rng).unwrap().clone();

        sqlx::query(
            r#"
            INSERT INTO orders (id, order_number, customer, origin, destination, status, scheduled_pickup, scheduled_delivery, actual_pickup, actual_delivery, vehicle_id, weight_kg, priority)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(id)
        .bind(order_number)
        .bind(customer)
        .bind(origin)
        .bind(dest)
        .bind(status.to_string())
        .bind(scheduled_pickup)
        .bind(scheduled_delivery)
        .bind::<Option<DateTime<Utc>>>(None)
        .bind::<Option<DateTime<Utc>>>(None)
        .bind::<Option<Uuid>>(None)
        .bind(weight)
        .bind(priority.to_string())
        .execute(pool)
        .await?;
    }

    tracing::info!("Simulation seed data inserted");
    Ok(())
}
    for _ in 0..rng.gen_range(1..5) {
        let event = event_types.choose(&mut rng).unwrap().to_string();
        events.push(event);
    }

    events
}