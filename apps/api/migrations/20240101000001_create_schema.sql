-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sim mode config
CREATE TYPE sim_mode AS ENUM ('real', 'simulation');

-- Vehicle status
CREATE TYPE vehicle_status AS ENUM ('idle', 'en_route', 'loading', 'unloading', 'maintenance', 'offline');

-- Order status
CREATE TYPE order_status AS ENUM ('pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'delayed', 'cancelled');

-- Priority
CREATE TYPE priority AS ENUM ('low', 'normal', 'high', 'express');

-- Warehouse status
CREATE TYPE warehouse_status AS ENUM ('normal', 'congested', 'maintenance');

-- Dock status
CREATE TYPE dock_status AS ENUM ('available', 'occupied', 'reserved', 'maintenance');

-- System configuration
CREATE TABLE system_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(255) UNIQUE NOT NULL,
    value VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Warehouses
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 0,
    current_utilization INTEGER NOT NULL DEFAULT 0,
    status warehouse_status NOT NULL DEFAULT 'normal',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vehicles
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    license_plate VARCHAR(50) NOT NULL,
    vehicle_type VARCHAR(100) NOT NULL,
    status vehicle_status NOT NULL DEFAULT 'idle',
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    eta TIMESTAMP WITH TIME ZONE,
    current_order_id UUID,
    driver_name VARCHAR(255),
    fuel_level DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(100) UNIQUE NOT NULL,
    customer VARCHAR(255) NOT NULL,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    status order_status NOT NULL DEFAULT 'pending',
    scheduled_pickup TIMESTAMP WITH TIME ZONE NOT NULL,
    scheduled_delivery TIMESTAMP WITH TIME ZONE NOT NULL,
    actual_pickup TIMESTAMP WITH TIME ZONE,
    actual_delivery TIMESTAMP WITH TIME ZONE,
    vehicle_id UUID,
    weight_kg DOUBLE PRECISION NOT NULL,
    priority priority NOT NULL DEFAULT 'normal',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Docks
CREATE TABLE docks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    dock_number INTEGER NOT NULL,
    status dock_status NOT NULL DEFAULT 'available',
    current_order_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_vehicle_id ON orders(vehicle_id);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_docks_warehouse_id ON docks(warehouse_id);
CREATE INDEX idx_docks_status ON docks(status);