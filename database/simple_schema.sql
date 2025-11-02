-- Reset Database: Drop all tables
-- Run this first to clean everything

DROP TABLE IF EXISTS density CASCADE;
DROP TABLE IF EXISTS foot_traffic CASCADE;
DROP TABLE IF EXISTS competitors CASCADE;
DROP TABLE IF EXISTS branches CASCADE;
DROP TABLE IF EXISTS zones CASCADE;
DROP TABLE IF EXISTS features_cache CASCADE;
DROP TABLE IF EXISTS population_density_points CASCADE;
DROP TABLE IF EXISTS foot_traffic_points CASCADE;

-- Simple Schema for Raiffeisen Decision Support

-- 1. Zones (Neighborhoods)
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    geometry GEOMETRY(Polygon, 4326),
    growth_score DECIMAL(5,4),
    bbox_min_lng DECIMAL(10,7),
    bbox_min_lat DECIMAL(10,7),
    bbox_max_lng DECIMAL(10,7),
    bbox_max_lat DECIMAL(10,7),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Raiffeisen Branches/ATMs
CREATE TABLE branches (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200),
    type VARCHAR(20), -- 'ATM' or 'Branch'
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    location GEOMETRY(Point, 4326),
    zone_id INTEGER REFERENCES zones(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Competitor Banks
CREATE TABLE competitors (
    id SERIAL PRIMARY KEY,
    bank_name VARCHAR(100),
    name VARCHAR(200),
    address TEXT,
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    location GEOMETRY(Point, 4326),
    zone_id INTEGER REFERENCES zones(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Foot Traffic Points
CREATE TABLE foot_traffic (
    id SERIAL PRIMARY KEY,
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    location GEOMETRY(Point, 4326),
    traffic_score DECIMAL(5,4),
    zone_id INTEGER REFERENCES zones(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Population Density Points
CREATE TABLE density (
    id SERIAL PRIMARY KEY,
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    location GEOMETRY(Point, 4326),
    density_value DECIMAL(10,2),
    zone_id INTEGER REFERENCES zones(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for spatial queries
CREATE INDEX idx_zones_geometry ON zones USING GIST(geometry);
CREATE INDEX idx_branches_location ON branches USING GIST(location);
CREATE INDEX idx_competitors_location ON competitors USING GIST(location);
CREATE INDEX idx_foot_traffic_location ON foot_traffic USING GIST(location);
CREATE INDEX idx_density_location ON density USING GIST(location);

-- Indexes for zone lookups
CREATE INDEX idx_branches_zone ON branches(zone_id);
CREATE INDEX idx_competitors_zone ON competitors(zone_id);
CREATE INDEX idx_foot_traffic_zone ON foot_traffic(zone_id);
CREATE INDEX idx_density_zone ON density(zone_id);

SELECT 'Schema created successfully!' as status;
