"""
Simple ETL: Load all data into Supabase
No dependencies on geopandas - just psycopg2, pandas, and json
"""
import json
import psycopg2
import pandas as pd
from pathlib import Path

# Database connection
DB_CONFIG = {
    'host': 'aws-1-eu-west-1.pooler.supabase.com',
    'port': 5432,
    'database': 'postgres',
    'user': 'postgres.ljetrhxwcklhwivtmwmu',
    'password': 'Raiffeisen',
    'sslmode': 'require'
}

def get_connection():
    return psycopg2.connect(**DB_CONFIG)

def reset_database():
    """Drop and recreate schema"""
    print("🔄 Resetting database...")
    conn = get_connection()
    cur = conn.cursor()
    
    # Read and execute schema
    schema_path = Path(__file__).parent / 'simple_schema.sql'
    with open(schema_path, 'r', encoding='utf-8') as f:
        cur.execute(f.read())
    
    conn.commit()
    cur.close()
    conn.close()
    print("✓ Database reset complete\n")

def load_zones():
    """Load zones from JSON"""
    print("📍 Loading zones...")
    
    base_path = Path(__file__).parent.parent / 'datasets' / 'neighborghoods'
    zones_file = base_path / 'bucharest_neighborhoods_simple.json'
    growth_file = base_path / 'growth_potential_simple.json'
    
    # Load files
    with open(zones_file, 'r', encoding='utf-8') as f:
        zones = json.load(f)
    
    with open(growth_file, 'r', encoding='utf-8') as f:
        growth = json.load(f)
    
    conn = get_connection()
    cur = conn.cursor()
    
    inserted = 0
    seen_names = set()
    
    for zone in zones:
        name = zone['name']
        
        # Skip duplicates
        if name in seen_names:
            print(f"  ⚠️  Skipping duplicate: {name}")
            continue
        seen_names.add(name)
        
        coords = zone['coordinates'][0]  # outer ring
        bbox = zone.get('bbox')
        growth_score = growth.get(name, 0.5)
        
        # Build WKT polygon
        points = ', '.join([f"{pt[0]} {pt[1]}" for pt in coords])
        wkt = f"POLYGON(({points}))"
        
        # Extract bbox
        if bbox and len(bbox) == 4:
            bbox_min_lng, bbox_min_lat, bbox_max_lng, bbox_max_lat = bbox
        else:
            lngs = [pt[0] for pt in coords]
            lats = [pt[1] for pt in coords]
            bbox_min_lng, bbox_max_lng = min(lngs), max(lngs)
            bbox_min_lat, bbox_max_lat = min(lats), max(lats)
        
        cur.execute("""
            INSERT INTO zones (name, geometry, growth_score, bbox_min_lng, bbox_min_lat, bbox_max_lng, bbox_max_lat)
            VALUES (%s, ST_GeomFromText(%s, 4326), %s, %s, %s, %s, %s)
        """, (name, wkt, growth_score, bbox_min_lng, bbox_min_lat, bbox_max_lng, bbox_max_lat))
        inserted += 1
    
    conn.commit()
    cur.close()
    conn.close()
    print(f"✓ Loaded {inserted} zones\n")

def load_branches():
    """Load Raiffeisen branches and ATMs from CSV"""
    print("🏦 Loading Raiffeisen branches/ATMs...")
    
    base_path = Path(__file__).parent.parent / 'datasets' / 'raiffeisen'
    atm_df = pd.read_csv(base_path / 'atm.csv')
    branch_df = pd.read_csv(base_path / 'branch.csv')
    
    atm_df['type'] = 'ATM'
    branch_df['type'] = 'Branch'
    combined = pd.concat([atm_df, branch_df], ignore_index=True)
    
    conn = get_connection()
    cur = conn.cursor()
    
    inserted = 0
    for _, row in combined.iterrows():
        name = row['id']
        branch_type = row['type']
        lat = row['lat']
        lng = row['lng']
        
        cur.execute("""
            INSERT INTO branches (name, type, latitude, longitude, location)
            VALUES (%s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))
        """, (name, branch_type, lat, lng, lng, lat))
        inserted += 1
    
    conn.commit()
    cur.close()
    conn.close()
    print(f"✓ Loaded {inserted} branches/ATMs\n")

def load_competitors():
    """Load competitor banks from JSON"""
    print("🏧 Loading competitor banks...")
    
    base_path = Path(__file__).parent.parent / 'datasets' / 'competition'
    bt_file = base_path / 'bt_atms_flat.json'
    comp_file = base_path / 'competition_flat.json'
    
    with open(bt_file, 'r', encoding='utf-8') as f:
        bt_data = json.load(f)
    
    with open(comp_file, 'r', encoding='utf-8') as f:
        comp_data = json.load(f)
    
    all_competitors = bt_data + comp_data
    
    conn = get_connection()
    cur = conn.cursor()
    
    inserted = 0
    for comp in all_competitors:
        bank_name = comp.get('bank_name', 'Unknown')
        name = comp.get('name', '')
        address = comp.get('address', '')
        lat = float(comp.get('latitude', 0))
        lng = float(comp.get('longitude', 0))
        
        if lat != 0 and lng != 0:
            cur.execute("""
                INSERT INTO competitors (bank_name, name, address, latitude, longitude, location)
                VALUES (%s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))
            """, (bank_name, name, address, lat, lng, lng, lat))
            inserted += 1
    
    conn.commit()
    cur.close()
    conn.close()
    print(f"✓ Loaded {inserted} competitor locations\n")

def load_foot_traffic():
    """Load foot traffic from GeoJSON"""
    print("🚶 Loading foot traffic data...")
    
    traffic_file = Path(__file__).parent.parent / 'datasets' / 'foot_traffic' / 'bucharest_foot_traffic.json'
    
    with open(traffic_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    features = data.get('features', [])
    
    conn = get_connection()
    cur = conn.cursor()
    
    inserted = 0
    for feature in features:
        coords = feature['geometry']['coordinates']
        props = feature['properties']
        
        lng, lat = coords[0], coords[1]
        traffic_score = props.get('foot_traffic', 0.5)
        
        cur.execute("""
            INSERT INTO foot_traffic (latitude, longitude, location, traffic_score)
            VALUES (%s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), %s)
        """, (lat, lng, lng, lat, traffic_score))
        inserted += 1
    
    conn.commit()
    cur.close()
    conn.close()
    print(f"✓ Loaded {inserted} foot traffic points\n")

def load_density():
    """Load population density from CSV"""
    print("👥 Loading population density...")
    
    density_file = Path(__file__).parent.parent / 'datasets' / 'population_density' / 'bucharest_density_filtered.csv'
    df = pd.read_csv(density_file)
    
    conn = get_connection()
    cur = conn.cursor()
    
    inserted = 0
    for _, row in df.iterrows():
        lng = float(row['X'])
        lat = float(row['Y'])
        density_value = float(row['Z'])
        
        cur.execute("""
            INSERT INTO density (latitude, longitude, location, density_value)
            VALUES (%s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), %s)
        """, (lat, lng, lng, lat, density_value))
        inserted += 1
    
    conn.commit()
    cur.close()
    conn.close()
    print(f"✓ Loaded {inserted} density points\n")

def assign_zones():
    """Assign zone_id to all points based on spatial intersection"""
    print("🗺️  Assigning zones to all points...")
    
    conn = get_connection()
    cur = conn.cursor()
    
    tables = ['branches', 'competitors', 'foot_traffic', 'density']
    
    for table in tables:
        cur.execute(f"""
            UPDATE {table} t
            SET zone_id = z.id
            FROM zones z
            WHERE ST_Within(t.location, z.geometry)
        """)
        updated = cur.rowcount
        print(f"  ✓ {table}: {updated} points assigned to zones")
    
    conn.commit()
    cur.close()
    conn.close()
    print()

def show_summary():
    """Show what was loaded"""
    print("=" * 60)
    print("📊 DATABASE SUMMARY")
    print("=" * 60)
    
    conn = get_connection()
    cur = conn.cursor()
    
    tables = ['zones', 'branches', 'competitors', 'foot_traffic', 'density']
    
    for table in tables:
        cur.execute(f"SELECT COUNT(*) FROM {table}")
        count = cur.fetchone()[0]
        
        if table != 'zones':
            cur.execute(f"SELECT COUNT(*) FROM {table} WHERE zone_id IS NOT NULL")
            with_zone = cur.fetchone()[0]
        else:
            with_zone = count
        
        print(f"{table:20} {count:6} rows  ({with_zone:6} with zone_id)")
    
    cur.close()
    conn.close()
    print("=" * 60)

if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("🚀 SIMPLE ETL PIPELINE")
    print("=" * 60 + "\n")
    
    try:
        reset_database()
        load_zones()
        load_branches()
        load_competitors()
        load_foot_traffic()
        load_density()
        assign_zones()
        show_summary()
        
        print("\n✅ ALL DATA LOADED SUCCESSFULLY!\n")
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}\n")
        import traceback
        traceback.print_exc()
