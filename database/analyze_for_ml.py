"""
Data Analysis: Explore what we have and define ML targets
"""
import psycopg2
import pandas as pd

DB_CONFIG = {
    'host': 'aws-1-eu-west-1.pooler.supabase.com',
    'port': 5432,
    'database': 'postgres',
    'user': 'postgres.ljetrhxwcklhwivtmwmu',
    'password': 'Raiffeisen',
    'sslmode': 'require'
}

def analyze_data():
    conn = psycopg2.connect(**DB_CONFIG)
    
    print("=" * 80)
    print("📊 DATA ANALYSIS FOR ML MODEL")
    print("=" * 80)
    
    # 1. Zone-level features we can compute
    print("\n1️⃣  AVAILABLE FEATURES PER ZONE:")
    print("-" * 80)
    
    query = """
    SELECT 
        z.name,
        z.growth_score,
        
        -- Raiffeisen presence
        COUNT(DISTINCT CASE WHEN b.type = 'ATM' THEN b.id END) as raiffeisen_atm_count,
        COUNT(DISTINCT CASE WHEN b.type = 'Branch' THEN b.id END) as raiffeisen_branch_count,
        
        -- Competitor presence  
        COUNT(DISTINCT c.id) as competitor_count,
        COUNT(DISTINCT c.bank_name) as competitor_brands,
        
        -- Foot traffic
        AVG(ft.traffic_score) as avg_foot_traffic,
        MAX(ft.traffic_score) as max_foot_traffic,
        COUNT(ft.id) as foot_traffic_points,
        
        -- Population density
        AVG(d.density_value) as avg_density,
        MAX(d.density_value) as max_density,
        COUNT(d.id) as density_points,
        
        -- Zone area (approximate)
        ST_Area(z.geometry::geography) / 1000000.0 as area_km2
        
    FROM zones z
    LEFT JOIN branches b ON b.zone_id = z.id
    LEFT JOIN competitors c ON c.zone_id = z.id
    LEFT JOIN foot_traffic ft ON ft.zone_id = z.id
    LEFT JOIN density d ON d.zone_id = z.id
    GROUP BY z.id, z.name, z.growth_score, z.geometry
    ORDER BY z.name
    LIMIT 5;
    """
    
    df = pd.read_sql(query, conn)
    print(df.to_string())
    
    # 2. Current Raiffeisen distribution
    print("\n\n2️⃣  CURRENT RAIFFEISEN PRESENCE DISTRIBUTION:")
    print("-" * 80)
    
    query2 = """
    SELECT 
        CASE 
            WHEN raiff_total = 0 THEN '0 - No presence'
            WHEN raiff_total = 1 THEN '1 - Single location'
            WHEN raiff_total BETWEEN 2 AND 5 THEN '2-5 - Low presence'
            WHEN raiff_total BETWEEN 6 AND 10 THEN '6-10 - Medium presence'
            ELSE '11+ - High presence'
        END as presence_category,
        COUNT(*) as zone_count,
        AVG(growth_score) as avg_growth_score,
        AVG(competitor_count) as avg_competitors
    FROM (
        SELECT 
            z.id,
            z.growth_score,
            COUNT(DISTINCT b.id) as raiff_total,
            COUNT(DISTINCT c.id) as competitor_count
        FROM zones z
        LEFT JOIN branches b ON b.zone_id = z.id
        LEFT JOIN competitors c ON c.zone_id = z.id
        GROUP BY z.id, z.growth_score
    ) subq
    GROUP BY presence_category
    ORDER BY presence_category;
    """
    
    df2 = pd.read_sql(query2, conn)
    print(df2.to_string())
    
    # 3. Underserved zones (high growth, low presence)
    print("\n\n3️⃣  TOP UNDERSERVED ZONES (High Growth + Low Raiffeisen):")
    print("-" * 80)
    
    query3 = """
    SELECT 
        z.name,
        z.growth_score,
        COUNT(DISTINCT b.id) as raiffeisen_locations,
        COUNT(DISTINCT c.id) as competitors,
        AVG(ft.traffic_score) as avg_foot_traffic,
        AVG(d.density_value) as avg_density
    FROM zones z
    LEFT JOIN branches b ON b.zone_id = z.id
    LEFT JOIN competitors c ON c.zone_id = z.id
    LEFT JOIN foot_traffic ft ON ft.zone_id = z.id
    LEFT JOIN density d ON d.zone_id = z.id
    GROUP BY z.id, z.name, z.growth_score
    HAVING z.growth_score > 0.1 AND COUNT(DISTINCT b.id) < 3
    ORDER BY z.growth_score DESC, COUNT(DISTINCT b.id) ASC
    LIMIT 10;
    """
    
    df3 = pd.read_sql(query3, conn)
    print(df3.to_string())
    
    conn.close()
    
    print("\n" + "=" * 80)
    print("✅ ANALYSIS COMPLETE")
    print("=" * 80)

if __name__ == "__main__":
    analyze_data()
