# API Reference — LogiTwin Control Tower

Base URL: `http://localhost:8080` (local demo)

All endpoints return JSON. The app has no external WMS, ERP, vehicle-telematics, robotics, or additive-manufacturing integrations. `MODE=real` reads configured SQLite operational rows; the project does not import live data automatically.

---

## Health

```bash
curl http://localhost:8080/health
```

**Example response:**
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

The rates shown here are demo values; vehicle, pending-order, and delayed-order counts are read from SQLite.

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

## Innovation Assessments

### Read site metrics and the latest assessments

```bash
curl http://localhost:8080/api/v1/innovation
```

Returns an object with `sites` and `assessments` arrays. Each site is based on a warehouse; assessments are persisted and linked to a warehouse ID.

### Create a proposal

The `initiative` must be `robotics` or `additive_manufacturing`. `details` must contain 4–500 characters. A newly created assessment has status `screening`.

```bash
curl -X POST http://localhost:8080/api/v1/innovation/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "initiative": "robotics",
    "warehouse_id": "WAREHOUSE_ID",
    "details": "Assess an assisted pallet-movement pilot for the outbound staging area."
  }'
```

### Update its screening status

Allowed values: `screening`, `approved`, `declined`.

```bash
curl -X PATCH http://localhost:8080/api/v1/innovation/assessments/ASSESSMENT_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'
```

These are persisted planning assessments; they do not activate or control equipment.

---

## Digital Twin / Simulation

### Get current mode

```bash
curl http://localhost:8080/api/v1/simulation/mode
```

**Response:** `{"mode": "real"}` or `{"mode": "simulation"}`

### Set mode (real ↔ simulation)

The selected mode is held in API process memory. Selecting simulation seeds the sample operational dataset only if the operational tables are empty.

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

### Run a simulation tick

Simulation-only writes return `409 Conflict` unless the API is currently in simulation mode. A tick advances one eligible vehicle in the separate shadow state: position, status, and fuel are changed there, and an event is persisted. Operational `vehicles` rows are not changed.

```bash
curl -X POST http://localhost:8080/api/v1/simulation/tick
```

**Example response:**
```json
{
  "tick_id": 1,
  "events_generated": 1,
  "events": ["SL-1234 moved to 48.4100, 9.9841; status idle → en_route."],
  "mode": "simulation",
  "timestamp": "2026-12-21T10:30:00Z"
}
```

### Inject a scenario incident

`incident_type` must be `traffic_delay`, `vehicle_breakdown`, `weather_disruption`, or `port_congestion`; `severity` must be `low`, `medium`, or `high`. A vehicle breakdown marks one simulated vehicle for maintenance. The other incident types are saved as scenario events; they do not change routes or operational order records.

```bash
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{
    "incident_type": "vehicle_breakdown",
    "target_id": null,
    "severity": "high"
  }'
```

**Response:**
```json
{
  "incident_id": "550e8400-e29b-41d4-a716-446655440002",
  "incident_type": "vehicle_breakdown",
  "target_id": "550e8400-e29b-41d4-a716-446655440003",
  "severity": "high",
  "status": "active",
  "message": "SL-1234 marked for maintenance in the simulated scenario.",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Read recent scenario events

Returns an array with up to 50 events, newest first:

```bash
curl http://localhost:8080/api/v1/simulation/events
```

### Reset simulated state and events

Available only in simulation mode. Clears the shadow state and event history; the next fleet read falls back to operational records.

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

# 4. Run a simulation tick and read its saved event
curl -X POST http://localhost:8080/api/v1/simulation/tick
curl http://localhost:8080/api/v1/simulation/events

# 5. Record a breakdown scenario without changing operational fleet rows
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{"incident_type": "vehicle_breakdown", "severity": "high"}'

# 6. Clear the scenario state and events
curl -X POST http://localhost:8080/api/v1/simulation/reset
```

## Warehouse environment (simulated)

```bash
# Current readings, alerts and batch status
curl http://localhost:8080/api/v1/environment

# Open (or close) dock door D3
curl -X POST http://localhost:8080/api/v1/environment/door \
  -H "Content-Type: application/json" \
  -d '{"open": true}'

# Advance five minutes
curl -X POST http://localhost:8080/api/v1/environment/advance

# Reset the scenario
curl -X POST http://localhost:8080/api/v1/environment/reset
```
