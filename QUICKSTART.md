# LogiTwin Control Tower - Quick Start Guide

## ✅ What's Working

The Rust backend API has been fixed and is now compiling and running successfully!

### Recent Fixes
- ✅ Fixed brace matching issues in models.rs and simulation.rs
- ✅ Added missing imports (uuid, utoipa)
- ✅ Added sqlx features (uuid, chrono) for SQLite support
- ✅ Made route handler functions public
- ✅ Fixed simulation.rs syntax errors
- ✅ Backend compiles and runs with SQLite database

## 🚀 Running the Backend API

### Option 1: With Simulation Mode (Recommended for testing)

```bash
cd apps/api

# Create database file
touch logitwin.db

# Run with simulation data
DATABASE_URL=logitwin.db MODE=simulation cargo run --release
```

### Option 2: Real Mode

```bash
cd apps/api

# Create database file
touch logitwin.db

# Run in real mode
DATABASE_URL=logitwin.db MODE=real cargo run --release
```

The API will start on `http://localhost:8080`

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
  -d '{"incident_type": "delay", "severity": "high"}'
```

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
**Solution:** Create the database file first:
```bash
cd apps/api
touch logitwin.db
```

### Port 8080 already in use
**Solution:** Kill the process or change the port:
```bash
# Find process using port 8080
lsof -i :8080

# Kill it
kill -9 <PID>
```

### Need to reset database
**Solution:** Delete and recreate:
```bash
cd apps/api
rm logitwin.db
touch logitwin.db
```

## 📚 API Documentation

When the server is running, visit:
- OpenAPI spec: `http://localhost:8080/docs/openapi.json`

## 🎯 Next Steps

1. **Test the API endpoints** using the curl commands above
2. **Set up the frontend** to connect to the backend
3. **Explore the digital twin features** in simulation mode
4. **Customize the data models** for your specific use case

---

**Backend Status:** ✅ Compiling and Running  
**Database:** ✅ SQLite (auto-created)  
**API Port:** 8080  
**Frontend Port:** 3000