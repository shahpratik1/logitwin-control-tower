# API Reference — LogiTwin Control Tower

Base URL: `http://localhost:8080` (local dev)

All endpoints return JSON. Content-Type: `application/json`.

---

## Health

```bash
curl http://localhost:8080/health
```

**Response:**
```json
{
  "status": "healthy",
  "database": true,
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "0.1.0"
}
```

---

## KPIs (Dashboard Metrics)

```bash
curl http://localhost:8080/api/v1/kpis
```

**Response:**
```json
{
  "on_time_rate": 94.2,
  "capacity_utilization": 78.5,
  "active_vehicles": 20,
  "pending_orders": 12,
  "delay_alerts": 2,
  "warehouse_efficiency": 88.1,
  "mode": "real"
}
```

---

## Fleet Management

### List all vehicles

```bash
curl http://localhost:8080/api/v1/fleet
```

### Get vehicle by ID

```bash
curl http://localhost:8080/api/v1/fleet/{VEHICLE_ID}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "license_plate": "SL-1234",
  "vehicle_type": "Semi-Trailer",
  "status": "en_route",
  "lat": 48.4056,
  "lng": 9.9781,
  "eta": "2024-01-15T14:30:00Z",
  "driver_name": "Hans Mueller",
  "fuel_level": 78.5
}
```

---

## Order Control

### List all orders

```bash
curl http://localhost:8080/api/v1/orders
```

### Get order by ID

```bash
curl http://localhost:8080/api/v1/orders/{ORDER_ID}
```

### Create a new order

```bash
curl -X POST http://localhost:8080/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": "BMW Group",
    "origin": "Ulm",
    "destination": "Berlin",
    "scheduled_pickup": "2024-01-16T08:00:00Z",
    "scheduled_delivery": "2024-01-16T18:00:00Z",
    "weight_kg": 5000.0,
    "priority": "express"
  }'
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "order_number": "ORD-8472",
  "status": "pending",
  "message": "Order created successfully"
}
```

---

## Warehouse Operations

### List warehouses

```bash
curl http://localhost:8080/api/v1/warehouse
```

### List dock doors

```bash
curl http://localhost:8080/api/v1/warehouse/docks
```

---

## Digital Twin / Simulation

### Get current mode

```bash
curl http://localhost:8080/api/v1/simulation/mode
```

**Response:** `{"mode": "real"}` or `{"mode": "simulation"}`

### Set mode (real ↔ simulation)

```bash
# Switch to simulation mode
curl -X POST http://localhost:8080/api/v1/simulation/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "simulation"}'

# Switch back to real mode
curl -X POST http://localhost:8080/api/v1/simulation/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "real"}'
```

### Run simulation tick

Generates new logistics events (vehicle moves, order pickups, delays):

```bash
curl -X POST http://localhost:8080/api/v1/simulation/tick
```

**Response:**
```json
{
  "tick_id": 1,
  "events_generated": 3,
  "events": ["VehicleEnRoute", "OrderPickedUp", "DelayAlert"],
  "mode": "simulation",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Inject an incident

Test alerting and rerouting under disruption:

```bash
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{
    "incident_type": "traffic_delay",
    "target_id": null,
    "severity": "high"
  }'
```

**Response:**
```json
{
  "incident_id": "550e8400-e29b-41d4-a716-446655440002",
  "incident_type": "traffic_delay",
  "target_id": null,
  "severity": "high",
  "status": "active",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Reset simulation

```bash
curl -X POST http://localhost:8080/api/v1/simulation/reset
```

---

## OpenAPI Spec

Full API specification: `http://localhost:8080/docs/openapi.json`

---

## Quick Test Script

```bash
# 1. Start the API (in one terminal)
cd apps/api && cargo run

# 2. In another terminal, run the health check
curl http://localhost:8080/health

# 3. Switch to simulation mode
curl -X POST http://localhost:8080/api/v1/simulation/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "simulation"}'

# 4. Run a simulation tick
curl -X POST http://localhost:8080/api/v1/simulation/tick

# 5. Inject an incident
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{"incident_type": "vehicle_breakdown", "severity": "high"}'

# 6. View updated KPIs
curl http://localhost:8080/api/v1/kpis
```
