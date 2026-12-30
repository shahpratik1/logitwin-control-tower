# LogiTwin Control Tower — Quick Start

This guide starts the local demo stack. It uses a persistent SQLite database and synthetic operational data; it does not connect to a live logistics platform.

To try it without installing anything, open the [live demo](https://logitwin-web.onrender.com). For hosting details, see [`docs/deployment.md`](docs/deployment.md).

## 🚀 Running the Backend API

For a workspace with sample fleet, orders, warehouses, and docks, start the API in **simulation mode**. Demo records are inserted only when the operational tables are empty; subsequent starts preserve records.

```bash
cd apps/api

DATABASE_URL=sqlite://logitwin-demo.db MODE=simulation cargo run
```

The API will start on `http://localhost:8080`. Then start the frontend in another terminal:

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:3000`. If you open the web app from another device on your network, the browser connects to port 8080 on the same host by default. Set `NEXT_PUBLIC_API_URL` before starting Next.js to use a different API host.

### Real mode (local data only)

`MODE=real` does not generate sample records or connect to an external system. It reads the configured SQLite operational tables. Import data yourself before using real mode. Switching to simulation mode seeds sample operational data only when those tables are empty and does not overwrite existing records. Simulation ticks and breakdowns use a separate vehicle-state overlay; reset clears that overlay and its event history.

```bash
cd apps/api
DATABASE_URL=sqlite://logitwin.db MODE=real cargo run
```

The demo database is separate from `logitwin.db`, so generated demo records do not mix with local real-mode data. It persists across restarts and is seeded once.

For a containerized demo, `docker compose up --build` starts the API with a persistent SQLite volume in simulation mode. The frontend is started separately with `cd apps/web && npm run dev`.

The fleet map uses public OpenStreetMap tiles and needs internet access. OSM attribution is displayed on the map; production deployments must follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

## 📡 Testing the API

### Health Check
```bash
curl http://localhost:8080/health
```

### Get KPIs
```bash
curl http://localhost:8080/api/v1/kpis
```

### Get Fleet (Vehicles)
```bash
curl http://localhost:8080/api/v1/fleet
```

### Get Orders
```bash
curl http://localhost:8080/api/v1/orders
```

### Simulation Mode Controls
```bash
# Get current mode
curl http://localhost:8080/api/v1/simulation/mode

# Set mode
curl -X POST http://localhost:8080/api/v1/simulation/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "simulation"}'

# Run simulation tick
curl -X POST http://localhost:8080/api/v1/simulation/tick

# Inject incident
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{"incident_type": "vehicle_breakdown", "severity": "high"}'

# Read persisted scenario events
curl http://localhost:8080/api/v1/simulation/events

# Reset simulated state and event history (simulation mode only)
curl -X POST http://localhost:8080/api/v1/simulation/reset
```

Available incident types: `traffic_delay`, `vehicle_breakdown`, `weather_disruption`, and `port_congestion`; severity must be `low`, `medium`, or `high`. Simulation-only write endpoints return `409 Conflict` in real mode.

### Innovation assessments

The Innovation workbench reads warehouse site metrics and persisted assessments from the API. Create a robotics or additive-manufacturing proposal linked to a warehouse, then set its status to `screening`, `approved`, or `declined`. These are planning assessments, not live equipment controls.

## 🔧 Frontend Setup

The frontend (Next.js) is in `apps/web/`. To run it:

```bash
cd apps/web
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

## 📁 Project Structure

```
logitwin-control-tower/
├── apps/
│   ├── api/              # Rust backend (Axum)
│   │   ├── src/
│   │   │   ├── main.rs
│   │   │   ├── routes.rs
│   │   │   ├── models.rs
│   │   │   ├── db.rs
│   │   │   └── simulation.rs
│   │   ├── migrations/   # SQL migrations
│   │   └── Cargo.toml
│   └── web/              # Next.js frontend
├── README.md
├── QUICKSTART.md
└── pitch-deck.md
```

## 🐛 Troubleshooting

### Database Error: "unable to open database file"
**Solution:** Ensure the directory in `DATABASE_URL` exists and is writable by the API process. Relative SQLite paths are resolved from the API process working directory.

### Fleet, orders or warehouse views are empty
Confirm the API health check at `http://localhost:8080/health`. A fresh database in real mode has no sample records. For a demo, restart the API with `MODE=simulation`; it seeds the sample data once if the operational tables are empty. The frontend displays API connection errors separately from a successful empty-data response.

### Port 8080 already in use
**Solution:** Identify the process first, then stop only that PID if it is safe to do so:
```bash
lsof -i :8080
kill <PID>
```

### Need to reset the demo database
Stop the API first. Back up `apps/api/logitwin-demo.db` before removing it; the next simulation-mode start will recreate and seed the demo database. Do not remove `logitwin.db` unless you intend to delete your separate local real-mode data.

## 📚 API Documentation

When the server is running, visit `http://localhost:8080/docs/openapi.json` for the OpenAPI specification. The complete request examples are in [`docs/api-examples.md`](docs/api-examples.md).

## 🎯 Next Steps

1. Visit `/fleet` and inspect the map and vehicle table.
2. Visit `/simulation`, advance a tick, inspect the persisted event, then reset.
3. Visit `/innovation`, submit a site-linked proposal and update its screening status.
4. Review the API reference and slideshow linked from [`README.md`](README.md).