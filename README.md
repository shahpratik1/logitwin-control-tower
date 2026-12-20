# LogiTwin Control Tower

**A full-stack logistics control tower with real-time data and digital twin simulation.** Built as a job pitch for a logistics digitalization/operations role at Seifert Logistics Group.

[![CI](https://github.com/pratikshah/logitwin-control-tower/actions/workflows/ci.yml/badge.svg)](https://github.com/pratikshah/logitwin-control-tower/actions/workflows/ci.yml)

## 🎯 The Pitch

This project demonstrates end-to-end full-stack engineering for a logistics control tower:

| Feature | What it shows |
|---------|---------------|
| **Rust + Axum backend** | Systems-level engineering, type-safe APIs, high performance |
| **Next.js + Tailwind dashboard** | Modern frontend, responsive, real-time updates |
| **Digital twin toggle** | Real mode vs. simulation mode — test without live data |
| **PostgreSQL + Redis** | Production-grade data stack |
| **GitHub Actions CI/CD** | Automated test, lint, build, deploy |
| **Vercel + Railway deployment** | Cloud-native, free-tier hosting |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Vercel (Free Tier)                       │
│              Next.js 14 + React + Tailwind                  │
│              Dashboard, Charts, Map, Digital Twin UI        │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTPS / REST + WebSocket
┌──────────────────────────────▼──────────────────────────────┐
│              Railway / Render (Free Tier)                   │
│              Rust Backend (Axum framework)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ API Layer    │  │ Digital Twin │  │ Simulation   │      │
│  │ (REST + WS)  │  │ Engine       │  │ Data Gen     │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                 │              │
│         └─────────────────┼─────────────────┘              │
│                           ▼                                │
│              PostgreSQL (Neon)  +  Redis (Upstash)         │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Live Demo

- **Frontend (Vercel):** https://logitwin-control-tower.vercel.app
- **Backend API (Railway):** https://logitwin-api.up.railway.app
- **API Docs:** https://logitwin-api.up.railway.app/docs/openapi.json

## 📂 Project Structure

```
logitwin-control-tower/
├── apps/
│   ├── web/                 # Next.js 14 frontend → Vercel
│   └── api/                 # Rust Axum backend → Railway
├── packages/
│   └── shared/              # Shared types/schemas
├── simulation/              # Digital twin engine (Rust)
├── docker/
│   └── docker-compose.yml   # Local dev stack
├── .github/workflows/
│   ├── ci.yml               # Test, clippy, build, lint
│   └── cd.yml               # Deploy to Vercel + Railway
├── README.md
└── pitch-deck.md            # One-pager for the recruiter
```

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 14, React, Tailwind, shadcn, Recharts, Leaflet | Fast, modern, free on Vercel |
| Backend | **Rust + Axum** | Memory-safe, blazing fast, production-ready |
| Simulation | Pure Rust event engine | Deterministic, testable digital twin |
| Database | PostgreSQL (Neon free) | Serverless, managed |
| Cache/Realtime | Redis (Upstash free) | WebSocket pub/sub |
| CI/CD | GitHub Actions | Automated testing and deployment |
| Hosting | Vercel + Railway | Free tier, zero config |

## 🧪 Digital Twin

The core differentiator: a toggle between **real API data** and a **Rust-powered digital twin simulation**.

- **Real mode:** Connects to live fleet, order, and warehouse APIs
- **Simulation mode:** Generates synthetic logistics events (vehicle movements, order pickups, delays, incidents)
- **Tick simulation:** Advance the simulation one step at a time
- **Incident injection:** Simulate traffic delays, vehicle breakdowns, weather disruptions, port congestion

This lets recruiters test the system without needing real data access.

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/v1/kpis` | Dashboard KPI metrics |
| GET | `/api/v1/fleet` | List all vehicles |
| GET | `/api/v1/fleet/:id` | Get vehicle details |
| GET | `/api/v1/orders` | List orders |
| POST | `/api/v1/orders` | Create order |
| GET | `/api/v1/orders/:id` | Get order details |
| GET | `/api/v1/warehouse` | List warehouses |
| GET | `/api/v1/warehouse/docks` | List dock doors |
| GET | `/api/v1/simulation/mode` | Get current mode |
| POST | `/api/v1/simulation/mode` | Set real/simulation mode |
| POST | `/api/v1/simulation/tick` | Advance simulation tick |
| POST | `/api/v1/simulation/incident` | Inject incident |
| POST | `/api/v1/simulation/reset` | Reset simulation |
| GET | `/ws` | WebSocket live updates |
| GET | `/docs/openapi.json` | API specification |

## 🛠️ Local Development

```bash
# Clone
git clone https://github.com/pratikshah/logitwin-control-tower.git
cd logitwin-control-tower

# Start local stack (PostgreSQL + Redis + API)
docker-compose up -d

# Run Rust backend
cd apps/api
cargo run

# Run Next.js frontend
cd apps/web
npm install
npm run dev

# Open http://localhost:3000
```

## 🧪 Testing

```bash
# Rust backend tests
cd apps/api
cargo test
cargo clippy --all-targets

# Frontend build & lint
cd apps/web
npm run build
npm run lint
```

## 📄 License

MIT

---

Built for a logistics digitalization pitch. Questions? Open an issue or connect on LinkedIn.