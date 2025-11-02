import csv
import json

# Convert branches CSV to JSON
branches = []
with open('datasets/raiffeisen/branch.csv', 'r', encoding='utf-8') as f:
    lines = f.readlines()
    for i, line in enumerate(lines[1:]):  # Skip header
        parts = line.strip().split(',')
        if len(parts) >= 4:
            branches.append({
                'id': i,
                'name': parts[1],
                'lat': float(parts[2]),
                'lng': float(parts[3])
            })

with open('frontend/public/data/branches.json', 'w', encoding='utf-8') as f:
    json.dump(branches, f, indent=2)

print(f"Created branches.json with {len(branches)} branches")

# Copy competitors
with open('datasets/competition/competition_flat.json', 'r', encoding='utf-8') as f:
    competitors = json.load(f)
    # Transform to simple format
    simple_competitors = [{
        'id': i,
        'name': c['name'],
        'bank_name': c['bank_name'],
        'lat': c['latitude'],
        'lng': c['longitude']
    } for i, c in enumerate(competitors)]

with open('frontend/public/data/competitors.json', 'w', encoding='utf-8') as f:
    json.dump(simple_competitors, f, indent=2)

print(f"Created competitors.json with {len(simple_competitors)} competitors")

# Convert foot traffic
with open('datasets/foot_traffic/bucharest_foot_traffic.json', 'r', encoding='utf-8') as f:
    traffic_geojson = json.load(f)
    traffic = [{
        'id': i,
        'lat': feature['geometry']['coordinates'][1],
        'lng': feature['geometry']['coordinates'][0],
        'foot_traffic': feature['properties']['foot_traffic']
    } for i, feature in enumerate(traffic_geojson['features'])]

with open('frontend/public/data/foot_traffic.json', 'w', encoding='utf-8') as f:
    json.dump(traffic, f, indent=2)

print(f"Created foot_traffic.json with {len(traffic)} points")

# Density data (if exists)
try:
    with open('datasets/density/bucharest_density_filtered.json', 'r', encoding='utf-8') as f:
        density_data = json.load(f)
        if isinstance(density_data, dict) and 'features' in density_data:
            density = [{
                'id': i,
                'lat': feature['geometry']['coordinates'][1],
                'lng': feature['geometry']['coordinates'][0],
                'density': feature['properties'].get('density', 0)
            } for i, feature in enumerate(density_data['features'])]
        else:
            density = []
    
    with open('frontend/public/data/density.json', 'w', encoding='utf-8') as f:
        json.dump(density, f, indent=2)
    
    print(f"Created density.json with {len(density)} points")
except Exception as e:
    print(f"Could not process density data: {e}")

print("\nAll data files created successfully!")
