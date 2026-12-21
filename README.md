# LogiTwin Control Tower

**A logistics operations prototype with an OpenStreetMap fleet view, persistent SQLite data, and an isolated digital-twin scenario.** Built as a portfolio project for logistics digitalization and operations.

[![CI](https://github.com/shahpratik1/logitwin-control-tower/actions/workflows/ci.yml/badge.svg)](https://github.com/shahpratik1/logitwin-control-tower/actions/workflows/ci.yml)

---

## 🎯 The Pitch (30 Seconds)

For a multi-site logistics operation, teams need a shared view of fleet, orders, and warehouse capacity — plus a way to explore scenarios without changing operational records.

**LogiTwin Control Tower** delivers exactly that:

| Module | What it does |
|--------|--------------|
| **Fleet Management** | Vehicle positions and statuses on an OpenStreetMap-backed map, with a matching fleet table |
| **Order Control** | Order list and creation, origin/destination, priority, and status |
| **Warehouse Ops** | Site utilization, warehouse records, and dock door status |
| **Digital Twin** | Advance an isolated vehicle-state overlay, persist scenario events, and reset to operational records |
| **Innovation Workbench** | Review warehouse-linked robotics and additive-manufacturing proposals through screening, approval, or decline |

Simulation uses a separate shadow state: fleet ticks and breakdowns do not overwrite operational vehicle records. This is a demo system, not connected to a live WMS/ERP, vehicle telematics, robotics equipment, or 3D printers. “Real” mode reads records already in the configured SQLite database; simulation mode supplies sample records when needed.

---

## 🗺️ Fleet map

The fleet view plots vehicle coordinates with OpenStreetMap tiles and includes attribution to OpenStreetMap contributors. Map tiles require internet access and use the public OSM tile service; follow its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). For production or high-volume use, select an appropriate tile provider.

---

## 🚀 One-Command Local Run

No cloud accounts or external backend services are required. OpenStreetMap tiles need internet access.

### Option A: Docker Compose API + local frontend

```bash
# Clone
git clone https://github.com/shahpratik1/logitwin-control-tower.git
cd logitwin-control-tower

# Start the API
make docker-up

# Start the frontend in another terminal
cd apps/web
npm install
npm run dev

# Open the dashboard
open http://localhost:3000
```

### Option B: Native (no Docker)

```bash
# Install web dependencies once
cd apps/web && npm install && cd ../..

# Start API and web app with persistent demo data
make run

# Open the dashboard
open http://localhost:3000
```

### Option C: Make targets

```bash
make help          # Show all available commands
make run           # Start API + frontend together using the demo database
make demo          # Start in Digital Twin mode
make test          # Run all tests
make lint          # Run clippy + ESLint
make build         # Build for production
```

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Frontend [Next.js 14 + Tailwind]
        A[Operations views]
        B[Simulation and Innovation]
    end

    subgraph Backend [Rust + Axum]
        G[REST API] --> H[KPIs and Operations Data]
        G --> I[Innovation Assessments]
        G --> J[Simulation Events and Shadow State]
    end

    subgraph Database [SQLite - embedded]
        L[(SQLite demo database)]
    end

    A --> G
    B --> G
    G --> L
```

- **Frontend:** Next.js 14, React, Tailwind CSS, Lucide icons
- **Backend:** Rust + Axum — memory-safe, high-performance, deterministic simulation
- **Database:** SQLite — local persistence, no external service needed
- **CI:** GitHub Actions workflow for automated checks

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 14, React, Tailwind, Lucide | Modern, fast, easy to deploy |
| Backend | **Rust + Axum** | Systems-level engineering, fearless concurrency |
| Simulation | Rust scenario engine + SQLite shadow state | Persisted events without mutating operational fleet rows |
| Map | React Leaflet + OpenStreetMap tiles | Geographic fleet overview with map attribution |
| Database | SQLite | Zero-config, local, portable |
| CI | GitHub Actions | Automated repository checks |
| Container | Docker Compose | Containerized API with persistent SQLite volume |

---

## 🧪 How to Test the Digital Twin

1. Start the app (see above)
2. Open `http://localhost:3000/simulation`
3. Advance a simulation tick; a vehicle status/position changes in the simulation overlay and the event is saved.
4. Inject a scenario incident. A vehicle-breakdown scenario marks a simulated vehicle for maintenance; other supported incidents are recorded as scenario events.
5. Reset the scenario to clear its overlay and event history, restoring the operational fleet view.

The mode is process-wide and in-memory; restarting the API in `MODE=simulation` starts it in simulation mode again.

### API Testing with curl

```bash
# Health check
curl http://localhost:8080/health

# Switch to simulation mode
curl -X POST http://localhost:8080/api/v1/simulation/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "simulation"}'

# Run a simulation tick
curl -X POST http://localhost:8080/api/v1/simulation/tick

# Inject a vehicle breakdown
curl -X POST http://localhost:8080/api/v1/simulation/incident \
  -H "Content-Type: application/json" \
  -d '{"incident_type": "vehicle_breakdown", "severity": "high"}'

# Read persisted scenario events
curl http://localhost:8080/api/v1/simulation/events

# Reset scenario state and events
curl -X POST http://localhost:8080/api/v1/simulation/reset
```

Full API reference: [`docs/api-examples.md`](docs/api-examples.md)

---

## 🎞️ GitHub slideshow

The concise, repository-hosted [pitch slideshow](pitch-deck.md) summarizes the working prototype and its boundaries. See [`.github/DEMO.md`](.github/DEMO.md) for a short live walkthrough script.

---

## 🛠️ Project Structure

```
logitwin-control-tower/
├── apps/
│   ├── web/                 # Next.js 14 frontend
│   └── api/                 # Rust Axum backend
├── docs/
│   └── api-examples.md      # curl examples for the REST endpoints
├── .github/
│   ├── workflows/           # GitHub Actions checks
│   └── DEMO.md              # Short walkthrough guide
├── docker-compose.yml       # API container and persistent demo database
├── Makefile                 # Development shortcuts
├── README.md
└── pitch-deck.md            # Recruiter pitch deck
```

---

## 🧪 Testing

```bash
# Rust backend tests
cd apps/api
cargo test
cargo clippy --all-targets

# Frontend checks
cd apps/web
npm run build
./node_modules/.bin/tsc --noEmit --incremental false

# Or everything at once
make test
```

---

## 👨‍💻 About Me

**Pratik Shah** — Full-stack engineer with a focus on systems programming (Rust) and modern web development (Next.js). This project demonstrates an end-to-end logistics prototype spanning frontend, backend, SQLite persistence, simulation, and testing.

- **GitHub:** https://github.com/shahpratik1
- **Repo:** https://github.com/shahpratik1/logitwin-control-tower

---

## 📄 License

MIT

---

Built for a logistics digitalization pitch. Questions? Open an issue or connect on LinkedIn.