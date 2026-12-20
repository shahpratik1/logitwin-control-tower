# Demo Recording Guide

A 2-minute Loom video makes your pitch 10x more compelling. Here's what to record.

---

## What to Show (2 minutes)

| Time | Scene | Action |
|------|-------|--------|
| 0:00-0:15 | Dashboard | Open `http://localhost:3000`. Show KPI cards with "Real Mode" badge. |
| 0:15-0:30 | Fleet page | Click "Fleet" in nav. Show vehicle table with statuses, positions, fuel. |
| 0:30-0:45 | Orders page | Click "Orders". Show order table with customer, route, priority. |
| 0:45-1:00 | Warehouse page | Click "Warehouse". Show capacity bars and dock door statuses. |
| 1:00-1:30 | **Digital Twin toggle** | Click the toggle in the top-right. Switch to "Digital Twin" mode. Explain: synthetic data, no live data needed. |
| 1:30-1:45 | Simulation tick | Click "⚡ Tick Simulation". Show new events generated (VehicleEnRoute, OrderPickedUp, etc.). |
| 1:45-2:00 | Incident injection | Click "🚦 Traffic Delay" or "🔧 Vehicle Breakdown". Show the incident being logged. |

---

## Tools

- **Loom** (free): https://www.loom.com — record screen + camera
- **QuickTime** (Mac): File → New Screen Recording
- **OBS** (free, cross-platform): https://obsproject.com

---

## What to Say (Script)

> "Hi, this is LogiTwin Control Tower — a full-stack logistics control tower I built as a pitch for the logistics digitalization role.
>
> The frontend is Next.js with Tailwind, the backend is Rust with Axum, and the data lives in SQLite.
>
> The key feature is the Digital Twin toggle — I can switch between live API data and a Rust-powered simulation with one click. This means I can demo the system without needing access to real shipment data.
>
> I can run simulation ticks to generate realistic logistics events, inject incidents like traffic delays or vehicle breakdowns, and watch the control tower respond.
>
> Everything is containerized with Docker, tested with GitHub Actions, and the repo is public on GitHub.
>
> Thank you."

---

## Where to Share

- Include the Loom link in your README
- Send it to the recruiter with your application
- Pin it in your GitHub repo description
