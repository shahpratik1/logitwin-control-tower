# LogiTwin Control Tower

**A full-stack logistics control tower with real-time data and digital twin simulation.** Built as a job pitch for a logistics digitalization / operations role at Seifert Logistics Group.

[![CI](https://github.com/shahpratik1/logitwin-control-tower/actions/workflows/ci.yml/badge.svg)](https://github.com/shahpratik1/logitwin-control-tower/actions/workflows/ci.yml)

---

## 🎯 The Pitch (30 Seconds)

Seifert Logistics moves freight across 45+ European locations. Operations teams need real-time visibility into fleet, orders, and warehouse capacity — plus a way to test routing and incident response without risking live shipments.

**LogiTwin Control Tower** delivers exactly that:

| Module | What it does |
|--------|--------------|
| **Fleet Management** | Live vehicle tracking, ETAs, fuel levels, driver assignment |
| **Order Control** | Inbound/outbound orders, priority routing, status tracking |
| **Warehouse Ops** | Dock door allocation, capacity utilization, congestion alerts |
| **Digital Twin** | Toggle between real API data and simulated logistics |
| **Incident Injection** | Test disruptions (traffic, breakdowns, weather, port congestion) |

**The differentiator:** A one-click toggle between **Real Mode** and **Digital Twin Mode**. The digital twin is a Rust-powered simulation engine that generates realistic logistics events — perfect for demos, stakeholder reviews, and stress testing without touching live data.

---

## 📸 Screenshots

> Add screenshots here after running locally:
> 1. `http://localhost:3000` — Dashboard with KPI cards
> 2. `http://localhost:3000/fleet` — Vehicle tracking table
> 3. `http://localhost:3000/simulation` — Digital twin with toggle and incident injection

Suggested screenshot names: `docs/screenshots/dashboard.png`, `docs/screenshots/fleet.png`, `docs/screenshots/simulation.png`

---

## 🚀 One-Command Local Run

No cloud accounts. No credit cards. No external services.

### Option A: Docker Compose (easiest)

```bash
# Clone
git clone https://github.com/shahpratik1/logitwin-control-tower.git
cd logitwin-control-tower

# Start everything
make docker-up

# Open the dashboard
open http://localhost:3000
```

### Option B: Native (no Docker)

```bash
# Terminal 1: Start the Rust API
cd apps/api
cargo run

# Terminal 2: Start the Next.js frontend
cd apps/web
npm install
npm run dev

# Open the dashboard
open http://localhost:3000
```

### Option C: Make targets

```bash
make help          # Show all available commands
make run           # Start API + frontend together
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
        A[Dashboard] --> B[KPI Cards]
        B --> C[Fleet Table]
        C --> D[Order Control]
        D --> E[Warehouse Ops]
        E --> F[Digital Twin Toggle]
    end

    subgraph Backend [Rust + Axum]
        G[REST API] --> H[KPIs]
        G --> I[Fleet Queries]
        G --> J[Order Management]
        G --> K[Simulation Engine]
    end

    subgraph Database [SQLite - embedded]
        L[(logitwin.db)]
    end

    F --> G
    G --> L
    K --> L
```

- **Frontend:** Next.js 14, React, Tailwind CSS, Lucide icons
- **Backend:** Rust + Axum — memory-safe, high-performance, deterministic simulation
- **Database:** SQLite — zero-config, embedded in the binary, no external service needed
- **CI/CD:** GitHub Actions — Rust clippy + tests, Next.js lint + build on every push

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 14, React, Tailwind, Lucide | Modern, fast, easy to deploy |
| Backend | **Rust + Axum** | Systems-level engineering, fearless concurrency |
| Simulation | Pure Rust event engine | Deterministic, testable digital twin |
| Database | SQLite | Zero-config, embedded, portable |
| CI/CD | GitHub Actions | Automated test, lint, build on every push |
| Container | Docker Compose | One-command local run |

---

## 🧪 How to Test the Digital Twin

1. Start the app (see above)
2. Open `http://localhost:3000/simulation`
3. **Toggle** to "Digital Twin" mode
4. Click **"⚡ Run Simulation Tick"** — watch new logistics events generate
5. Click **"🚦 Traffic Delay"** or **"🔧 Vehicle Breakdown"** — inject an incident
6. Watch the KPI dashboard update with the incident reflected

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

# View updated KPIs
curl http://localhost:8080/api/v1/kpis
```

Full API reference: [`docs/api-examples.md`](docs/api-examples.md)

---

## 📄 Pitch Deck

[`pitch-deck.md`](pitch-deck.md) — Recruiter-ready one-pager with slides covering the problem, solution, tech stack, architecture, and next steps.

---

## 📹 Demo Video

Record a 2-minute Loom showing the dashboard, digital twin toggle, and incident injection. See [`.github/DEMO.md`](.github/DEMO.md) for a scene-by-scene guide and script.

---

## 🛠️ Project Structure

```
logitwin-control-tower/
├── apps/
│   ├── web/                 # Next.js 14 frontend
│   └── api/                 # Rust Axum backend
├── docs/
│   └── api-examples.md      # curl examples for every endpoint
├── .github/
│   ├── workflows/           # CI/CD (GitHub Actions)
│   └── DEMO.md              # Demo recording guide
├── docker-compose.yml       # One-command local run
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
cargo clippy --all-targets -- -D warnings

# Frontend build check
cd apps/web
npm run build
npm run lint

# Or everything at once
make test
```

---

## 👨‍💻 About Me

**Pratik Shah** — Full-stack engineer with a focus on systems programming (Rust) and modern web development (Next.js). This project demonstrates end-to-end full-stack engineering for logistics operations: frontend, backend, database, simulation, testing, and CI/CD.

- **GitHub:** https://github.com/shahpratik1
- **Repo:** https://github.com/shahpratik1/logitwin-control-tower

---

## 📄 License

MIT

---

Built for a logistics digitalization pitch. Questions? Open an issue or connect on LinkedIn.