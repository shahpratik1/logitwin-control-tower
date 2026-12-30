CREATE TABLE IF NOT EXISTS simulation_vehicle_state (
    vehicle_id TEXT PRIMARY KEY REFERENCES vehicles(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('idle', 'en_route', 'loading', 'unloading', 'maintenance', 'offline')),
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    fuel_level REAL NOT NULL,
    last_updated TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS simulation_events (
    id TEXT PRIMARY KEY,
    tick_id INTEGER,
    event_type TEXT NOT NULL,
    message TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    details TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_simulation_events_created_at
    ON simulation_events(created_at);

CREATE TABLE IF NOT EXISTS innovation_assessments (
    id TEXT PRIMARY KEY,
    initiative TEXT NOT NULL CHECK (initiative IN ('robotics', 'additive_manufacturing')),
    warehouse_id TEXT NOT NULL REFERENCES warehouses(id),
    details TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'screening' CHECK (status IN ('screening', 'approved', 'declined')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_innovation_assessments_created_at
    ON innovation_assessments(created_at);
