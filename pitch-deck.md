# LogiTwin Control Tower — Pitch Deck

**Position:** Logistics Digitalization / Operations / WMS Role  
**Company:** Seifert Logistics Group  
**Candidate:** Pratik Shah  
**Demo:** https://logitwin-control-tower.vercel.app  
**Repo:** https://github.com/pratikshah/logitwin-control-tower  

---

## Slide 1: The Problem

Seifert Logistics moves freight across 45+ European locations with 3,500+ employees. Operations teams need:

- Real-time visibility into fleet, orders, and warehouse capacity
- A way to test routing and incident response without risking live shipments
- A system that scales from manual tracking to automated control tower

---

## Slide 2: The Solution — LogiTwin Control Tower

A full-stack logistics control tower with:

| Module | What it does |
|--------|--------------|
| **Fleet Management** | Live vehicle tracking, ETAs, fuel levels, driver assignment |
| **Order Control** | Inbound/outbound orders, priority routing, status tracking |
| **Warehouse Ops** | Dock door allocation, capacity utilization, congestion alerts |
| **Digital Twin** | Toggle between real API data and simulated logistics |
| **Incident Injection** | Test disruptions (traffic, breakdowns, weather, port congestion) |

---

## Slide 3: Digital Twin — The Differentiator

```
┌─────────────────────────────────────────┐
│  REAL MODE      ◀───▶   SIMULATION MODE │
│  Live API data   │   Synthetic logistics │
│  Production      │   Test & demo         │
└─────────────────────────────────────────┘
```

- Switch modes with one toggle — no code changes
- Simulation tick generates realistic events (vehicle moves, order pickups, delays)
- Inject incidents to validate alerting and rerouting logic
- Perfect for demos, stakeholder reviews, and stress testing

---

## Slide 4: Tech Stack

```
Frontend:  Next.js 14 + React + Tailwind + Recharts + Leaflet
Backend:   Rust + Axum (memory-safe, high-performance)
Database:  PostgreSQL (Neon serverless)
Cache:     Redis (Upstash)
Realtime:  WebSocket for live KPI updates
CI/CD:     GitHub Actions → Vercel (frontend) + Railway (backend)
```

**Why Rust?** Systems-level engineering, zero-cost abstractions, fearless concurrency — ideal for a simulation engine that must run deterministically and fast.

---

## Slide 5: Architecture

```
Vercel (frontend)  ──REST/WS──>  Railway (Rust API)  ──┬──> PostgreSQL
                                                       └──> Redis
```

- Frontend deployed on Vercel (free tier)
- Backend deployed on Railway (free trial)
- GitHub Actions runs tests, clippy, lint, build on every PR
- Auto-deploy on merge to `main`

---

## Slide 6: API Design

RESTful endpoints with OpenAPI/Swagger documentation:

```
GET    /api/v1/kpis           → Dashboard metrics
GET    /api/v1/fleet          → Vehicle list
POST   /api/v1/orders         → Create order
POST   /api/v1/simulation/tick → Advance digital twin
POST   /api/v1/simulation/incident → Inject disruption
GET    /ws                    → Live WebSocket updates
```

Full OpenAPI spec at `/docs/openapi.json`.

---

## Slide 7: What This Proves

- ✅ Full-stack development (frontend + backend + database)
- ✅ Systems programming (Rust backend)
- ✅ Domain knowledge (logistics, WMS, control tower)
- ✅ Simulation & testing (digital twin, incident injection)
- ✅ DevOps (CI/CD, containerization, cloud deployment)
- ✅ API design (REST, OpenAPI, WebSocket)
- ✅ Production mindset (health checks, error handling, migrations)

---

## Slide 8: Next Steps

1. Connect to Seifert's existing WMS/ERP via API adapters
2. Add role-based access control (dispatcher, manager, admin)
3. Add predictive ETA using historical data
4. Add mobile driver app (React Native)
5. Add carbon emissions tracking per shipment

---

**Live demo:** https://logitwin-control-tower.vercel.app  
**GitHub:** https://github.com/pratikshah/logitwin-control-tower  
**API docs:** https://logitwin-api.up.railway.app/docs/openapi.json