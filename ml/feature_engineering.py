"""
Feature Engineering: Extract and compute all ML features from database
"""
import psycopg2
import pandas as pd
import numpy as np
from pathlib import Path

DB_CONFIG = {
    'host': 'aws-1-eu-west-1.pooler.supabase.com',
    'port': 5432,
    'database': 'postgres',
    'user': 'postgres.ljetrhxwcklhwivtmwmu',
    'password': 'Raiffeisen',
    'sslmode': 'require'
}

def extract_features():
    """Extract all features from database"""
    print("=" * 80)
    print("🔧 FEATURE ENGINEERING")
    print("=" * 80)
    
    conn = psycopg2.connect(**DB_CONFIG)
    
    # Extract raw features per zone
    query = """
    SELECT 
        z.id as zone_id,
        z.name as zone_name,
        z.growth_score,
        
        -- Zone characteristics
        ST_Area(z.geometry::geography) / 1000000.0 as area_km2,
        (z.bbox_max_lng - z.bbox_min_lng) * (z.bbox_max_lat - z.bbox_min_lat) as bbox_area,
        
        -- Raiffeisen presence
        COUNT(DISTINCT CASE WHEN b.type = 'ATM' THEN b.id END) as raiffeisen_atm_count,
        COUNT(DISTINCT CASE WHEN b.type = 'Branch' THEN b.id END) as raiffeisen_branch_count,
        
        -- Competitor presence  
        COUNT(DISTINCT c.id) as competitor_count,
        COUNT(DISTINCT c.bank_name) as competitor_brands,
        
        -- Foot traffic
        AVG(COALESCE(ft.traffic_score, 0)) as avg_foot_traffic,
        MAX(COALESCE(ft.traffic_score, 0)) as max_foot_traffic,
        COUNT(ft.id) as foot_traffic_points,
        
        -- Population density
        AVG(COALESCE(d.density_value, 0)) as avg_density,
        MAX(COALESCE(d.density_value, 0)) as max_density,
        COUNT(d.id) as density_points
        
    FROM zones z
    LEFT JOIN branches b ON b.zone_id = z.id
    LEFT JOIN competitors c ON c.zone_id = z.id
    LEFT JOIN foot_traffic ft ON ft.zone_id = z.id
    LEFT JOIN density d ON d.zone_id = z.id
    GROUP BY z.id, z.name, z.growth_score, z.geometry, z.bbox_min_lng, z.bbox_min_lat, z.bbox_max_lng, z.bbox_max_lat
    ORDER BY z.name;
    """
    
    print("\n📊 Extracting raw features from database...")
    df = pd.read_sql(query, conn)
    conn.close()
    
    print(f"✓ Extracted {len(df)} zones with {len(df.columns)} raw features")
    
    # Engineer additional features
    print("\n🔨 Engineering derived features...")
    
    # Total Raiffeisen locations
    df['raiffeisen_total'] = df['raiffeisen_atm_count'] + df['raiffeisen_branch_count']
    
    # Density metrics (per km²)
    df['raiffeisen_density'] = df['raiffeisen_total'] / (df['area_km2'] + 0.001)  # Avoid div by 0
    df['competitor_density'] = df['competitor_count'] / (df['area_km2'] + 0.001)
    
    # Market share
    total_locations = df['raiffeisen_total'] + df['competitor_count']
    df['market_share'] = np.where(
        total_locations > 0,
        df['raiffeisen_total'] / total_locations,
        0.0
    )
    
    # Saturation index (total banking locations per population)
    df['saturation_index'] = total_locations / (df['avg_density'] * df['area_km2'] + 1)
    
    # Underserved indicator (low Raiffeisen, high competitors)
    df['is_underserved'] = (
        (df['raiffeisen_total'] < df['competitor_count']) & 
        (df['competitor_count'] > 0)
    ).astype(int)
    
    # Data quality score (how much data we have)
    df['data_quality'] = (
        (df['foot_traffic_points'] > 0).astype(int) +
        (df['density_points'] > 0).astype(int)
    ) / 2.0
    
    # Competition intensity
    df['competition_intensity'] = df['competitor_brands'] * df['competitor_density']
    
    print(f"✓ Added {len(df.columns) - 16} derived features")
    
    # Fill missing values
    df = df.fillna(0)
    
    # Show sample
    print("\n📋 Sample features (first 3 zones):")
    print("-" * 80)
    sample_cols = ['zone_name', 'growth_score', 'raiffeisen_total', 'competitor_count', 
                   'avg_density', 'avg_foot_traffic', 'market_share']
    print(df[sample_cols].head(3).to_string())
    
    # Save to CSV
    output_path = Path(__file__).parent / 'data' / 'features.csv'
    output_path.parent.mkdir(exist_ok=True)
    df.to_csv(output_path, index=False)
    
    print(f"\n✓ Features saved to: {output_path}")
    print(f"✓ Total features: {len(df.columns)}")
    print(f"✓ Total zones: {len(df)}")
    
    return df

if __name__ == "__main__":
    features = extract_features()
    
    print("\n" + "=" * 80)
    print("✅ FEATURE ENGINEERING COMPLETE")
    print("=" * 80)
    print("\nFeature columns:")
    for i, col in enumerate(features.columns, 1):
        print(f"  {i:2}. {col}")
