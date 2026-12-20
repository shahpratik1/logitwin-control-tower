use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::Type;
use uuid::Uuid;
use utoipa::ToSchema;

/// System-wide mode: "real" uses live API data, "simulation" uses the digital twin
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Type, ToSchema)]
#[sqlx(type_name = "sim_mode", rename_all = "lowercase")]
pub enum SimMode {
    Real,
    Simulation,
}

impl std::fmt::Display for SimMode {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            SimMode::Real => write!(f, "real"),
            SimMode::Simulation => write!(f, "simulation"),
        }
    }
}

use std::str::FromStr;

impl FromStr for SimMode {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "real" => Ok(SimMode::Real),
            "simulation" => Ok(SimMode::Simulation),
            _ => Err(format!("invalid sim mode: {}", s)),
        }
    }
}

// ============================================================================
// KPI Models
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct Kpis {
    pub on_time_rate: f64,
    pub capacity_utilization: f64,
    pub active_vehicles: i32,
    pub pending_orders: i32,
    pub delay_alerts: i32,
    pub warehouse_efficiency: f64,
    pub mode: SimMode,
}

// ============================================================================
// Fleet / Vehicle Models
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow, ToSchema)]
pub struct Vehicle {
    pub id: Uuid,
    pub license_plate: String,
    pub vehicle_type: String,
    pub status: VehicleStatus,
    pub lat: f64,
    pub lng: f64,
    pub eta: Option<DateTime<Utc>>,
    pub current_order_id: Option<Uuid>,
    pub driver_name: Option<String>,
    pub fuel_level: f64,
    pub last_updated: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, ToSchema)]
#[sqlx(type_name = "vehicle_status", rename_all = "lowercase")]
pub enum VehicleStatus {
    Idle,
    EnRoute,
    Loading,
    Unloading,
    Maintenance,
    Offline,
}

impl std::fmt::Display for VehicleStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            VehicleStatus::Idle => write!(f, "idle"),
            VehicleStatus::EnRoute => write!(f, "en_route"),
            VehicleStatus::Loading => write!(f, "loading"),
            VehicleStatus::Unloading => write!(f, "unloading"),
            VehicleStatus::Maintenance => write!(f, "maintenance"),
            VehicleStatus::Offline => write!(f, "offline"),
        }
    }
}

impl FromStr for VehicleStatus {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "idle" => Ok(VehicleStatus::Idle),
            "en_route" => Ok(VehicleStatus::EnRoute),
            "loading" => Ok(VehicleStatus::Loading),
            "unloading" => Ok(VehicleStatus::Unloading),
            "maintenance" => Ok(VehicleStatus::Maintenance),
            "offline" => Ok(VehicleStatus::Offline),
            _ => Err(format!("invalid vehicle status: {}", s)),
        }
    }
}

// ============================================================================
// Order Models
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow, ToSchema)]
pub struct Order {
    pub id: Uuid,
    pub order_number: String,
    pub customer: String,
    pub origin: String,
    pub destination: String,
    pub status: OrderStatus,
    pub scheduled_pickup: DateTime<Utc>,
    pub scheduled_delivery: DateTime<Utc>,
    pub actual_pickup: Option<DateTime<Utc>>,
    pub actual_delivery: Option<DateTime<Utc>>,
    pub vehicle_id: Option<Uuid>,
    pub weight_kg: f64,
    pub priority: Priority,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, ToSchema)]
#[sqlx(type_name = "order_status", rename_all = "lowercase")]
pub enum OrderStatus {
    Pending,
    Assigned,
    PickedUp,
    InTransit,
    Delivered,
    Delayed,
    Cancelled,
}

impl std::fmt::Display for OrderStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            OrderStatus::Pending => write!(f, "pending"),
            OrderStatus::Assigned => write!(f, "assigned"),
            OrderStatus::PickedUp => write!(f, "picked_up"),
            OrderStatus::InTransit => write!(f, "in_transit"),
            OrderStatus::Delivered => write!(f, "delivered"),
            OrderStatus::Delayed => write!(f, "delayed"),
            OrderStatus::Cancelled => write!(f, "cancelled"),
        }
    }
}

impl FromStr for OrderStatus {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "pending" => Ok(OrderStatus::Pending),
            "assigned" => Ok(OrderStatus::Assigned),
            "picked_up" => Ok(OrderStatus::PickedUp),
            "in_transit" => Ok(OrderStatus::InTransit),
            "delivered" => Ok(OrderStatus::Delivered),
            "delayed" => Ok(OrderStatus::Delayed),
            "cancelled" => Ok(OrderStatus::Cancelled),
            _ => Err(format!("invalid order status: {}", s)),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, ToSchema)]
#[sqlx(type_name = "priority", rename_all = "lowercase")]
pub enum Priority {
    Low,
    Normal,
    High,
    Express,
}

impl std::fmt::Display for Priority {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Priority::Low => write!(f, "low"),
            Priority::Normal => write!(f, "normal"),
            Priority::High => write!(f, "high"),
            Priority::Express => write!(f, "express"),
        }
    }
}

impl FromStr for Priority {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "low" => Ok(Priority::Low),
            "normal" => Ok(Priority::Normal),
            "high" => Ok(Priority::High),
            "express" => Ok(Priority::Express),
            _ => Err(format!("invalid priority: {}", s)),

// ============================================================================
// Warehouse / Dock Models
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow, ToSchema)]
pub struct Warehouse {
    pub id: Uuid,
    pub name: String,
    pub location: String,
    pub capacity: i32,
    pub current_utilization: i32,
    pub status: WarehouseStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, ToSchema)]
#[sqlx(type_name = "warehouse_status", rename_all = "lowercase")]
pub enum WarehouseStatus {
    Normal,
    Congested,
    Maintenance,
}

impl std::fmt::Display for WarehouseStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            WarehouseStatus::Normal => write!(f, "normal"),
            WarehouseStatus::Congested => write!(f, "congested"),
            WarehouseStatus::Maintenance => write!(f, "maintenance"),
        }
    }
}

impl FromStr for WarehouseStatus {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "normal" => Ok(WarehouseStatus::Normal),
            "congested" => Ok(WarehouseStatus::Congested),
            "maintenance" => Ok(WarehouseStatus::Maintenance),
            _ => Err(format!("invalid warehouse status: {}", s)),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow, ToSchema)]
pub struct Dock {
    pub id: Uuid,
    pub warehouse_id: Uuid,
    pub dock_number: i32,
    pub status: DockStatus,
    pub current_order_id: Option<Uuid>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Type, ToSchema)]
#[sqlx(type_name = "dock_status", rename_all = "lowercase")]
pub enum DockStatus {
    Available,
    Occupied,
    Reserved,
    Maintenance,
}

impl std::fmt::Display for DockStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            DockStatus::Available => write!(f, "available"),
            DockStatus::Occupied => write!(f, "occupied"),
            DockStatus::Reserved => write!(f, "reserved"),
            DockStatus::Maintenance => write!(f, "maintenance"),
        }
    }
}

impl FromStr for DockStatus {
    type Err = String;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s {
            "available" => Ok(DockStatus::Available),
            "occupied" => Ok(DockStatus::Occupied),
            "reserved" => Ok(DockStatus::Reserved),
            "maintenance" => Ok(DockStatus::Maintenance),
            _ => Err(format!("invalid dock status: {}", s)),
        }
    }
}

// ============================================================================
// Simulation Control Models
// ============================================================================

#[derive(Debug, Deserialize, ToSchema)]
pub struct SetSimMode {
    pub mode: SimMode,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct InjectIncident {
    pub incident_type: String,
    pub target_id: Option<String>,
    pub severity: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct SimulationTick {
    pub tick_id: u64,
    pub events_generated: i32,
    pub mode: SimMode,
    pub timestamp: DateTime<Utc>,
}
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CreateOrder {
    pub customer: String,
    pub origin: String,
    pub destination: String,
    pub scheduled_pickup: DateTime<Utc>,
    pub scheduled_delivery: DateTime<Utc>,
    pub weight_kg: f64,
    pub priority: Priority,
}