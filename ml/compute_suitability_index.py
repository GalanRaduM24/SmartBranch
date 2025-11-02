"""
Suitability Index: Compute target variable using weighted features
"""
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.preprocessing import MinMaxScaler

def normalize_features(df):
    """Normalize features to 0-1 range"""
    features_to_normalize = [
        'growth_score',  # Already 0-1
        'area_km2',
        'avg_density',
        'max_density',
        'avg_foot_traffic',
        'max_foot_traffic',
        'raiffeisen_density',
        'competitor_density',
        'saturation_index',
        'competition_intensity'
    ]
    
    df_norm = df.copy()
    scaler = MinMaxScaler()
    
    for feat in features_to_normalize:
        if feat in df.columns:
            df_norm[f'{feat}_norm'] = scaler.fit_transform(df[[feat]])
    
    return df_norm, scaler

def compute_suitability_index(df):
    """
    Compute Suitability Index (SI) using weighted formula
    
    SI measures how suitable a zone is for new Raiffeisen location
    Range: 0 (unsuitable) to 1 (highly suitable)
    """
    print("=" * 80)
    print("📐 COMPUTING SUITABILITY INDEX")
    print("=" * 80)
    
    # Normalize features
    print("\n1️⃣  Normalizing features to 0-1 range...")
    df_norm, scaler = normalize_features(df)
    
    # Compute SI using weighted formula
    print("\n2️⃣  Computing weighted Suitability Index...")
    
    si = (
        # Growth potential (25%) - Higher growth = more suitable
        0.25 * df_norm['growth_score'] +
        
        # Population density (20%) - More people = more potential customers
        0.20 * df_norm['avg_density_norm'] +
        
        # Foot traffic (15%) - Higher traffic = more visibility/usage
        0.15 * df_norm['avg_foot_traffic_norm'] +
        
        # Underserved market (15%) - Low market share = opportunity
        0.15 * (1 - df_norm['market_share']) +
        
        # Low saturation (10%) - Not oversaturated = room to grow
        0.10 * (1 - df_norm['saturation_index_norm']) +
        
        # Zone size (10%) - Larger zones may need more locations
        0.10 * df_norm['area_km2_norm'] +
        
        # Market validation (5%) - Competitors present = proven market
        0.05 * (df['competitor_brands'] > 0).astype(float)
    )
    
    df_norm['suitability_index'] = si.clip(0, 1)  # Ensure 0-1 range
    
    # Classify into recommendation categories
    df_norm['recommendation'] = pd.cut(
        df_norm['suitability_index'],
        bins=[0, 0.4, 0.7, 1.0],
        labels=['Skip', 'ATM', 'Branch'],
        include_lowest=True
    )
    
    print("\n3️⃣  Suitability Index Distribution:")
    print("-" * 80)
    print(df_norm['suitability_index'].describe())
    
    print("\n4️⃣  Recommendation Distribution:")
    print("-" * 80)
    print(df_norm['recommendation'].value_counts().sort_index())
    
    # Show top opportunities
    print("\n5️⃣  TOP 10 OPPORTUNITIES (Highest SI):")
    print("-" * 80)
    top_10 = df_norm.nlargest(10, 'suitability_index')[
        ['zone_name', 'suitability_index', 'recommendation', 'growth_score', 
         'raiffeisen_total', 'competitor_count', 'avg_density']
    ]
    print(top_10.to_string(index=False))
    
    # Save
    output_path = Path(__file__).parent / 'data' / 'features_with_si.csv'
    df_norm.to_csv(output_path, index=False)
    print(f"\n✓ Saved to: {output_path}")
    
    return df_norm

def explain_si_components(df, zone_name):
    """Explain SI breakdown for a specific zone"""
    zone = df[df['zone_name'] == zone_name].iloc[0]
    
    print(f"\n🔍 SUITABILITY INDEX BREAKDOWN: {zone_name}")
    print("=" * 80)
    print(f"Total SI: {zone['suitability_index']:.3f} → Recommendation: {zone['recommendation']}")
    print("\nComponent contributions:")
    
    components = [
        ('Growth Potential', 0.25, zone['growth_score']),
        ('Population Density', 0.20, zone.get('avg_density_norm', 0)),
        ('Foot Traffic', 0.15, zone.get('avg_foot_traffic_norm', 0)),
        ('Underserved Market', 0.15, 1 - zone['market_share']),
        ('Low Saturation', 0.10, 1 - zone.get('saturation_index_norm', 0)),
        ('Zone Size', 0.10, zone.get('area_km2_norm', 0)),
        ('Market Validation', 0.05, float(zone['competitor_brands'] > 0))
    ]
    
    for name, weight, value in components:
        contribution = weight * value
        print(f"  • {name:20} ({weight:.0%}): {value:5.3f} → +{contribution:.3f}")
    
    print("\nKey metrics:")
    print(f"  • Raiffeisen locations: {zone['raiffeisen_total']:.0f}")
    print(f"  • Competitors: {zone['competitor_count']:.0f}")
    print(f"  • Market share: {zone['market_share']:.1%}")
    print(f"  • Avg density: {zone['avg_density']:.0f}")
    print(f"  • Avg foot traffic: {zone['avg_foot_traffic']:.3f}")

if __name__ == "__main__":
    # Load features
    features_path = Path(__file__).parent / 'data' / 'features.csv'
    
    if not features_path.exists():
        print("❌ Features file not found. Run feature_engineering.py first!")
        exit(1)
    
    df = pd.read_csv(features_path)
    
    # Compute SI
    df_with_si = compute_suitability_index(df)
    
    # Example: Explain SI for a specific zone
    if len(df_with_si) > 0:
        example_zone = df_with_si.nlargest(1, 'suitability_index').iloc[0]['zone_name']
        explain_si_components(df_with_si, example_zone)
    
    print("\n" + "=" * 80)
    print("✅ SUITABILITY INDEX COMPUTED")
    print("=" * 80)
