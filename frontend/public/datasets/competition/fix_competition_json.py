import json

# Fix competition.json
with open('competition.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

flat = []
for bank_name, bank_data in data.items():
    if isinstance(bank_data, dict) and 'branches' in bank_data:
        for branch in bank_data['branches']:
            flat.append({
                'bank_name': bank_name,
                'name': branch.get('name', ''),
                'address': branch.get('address', ''),
                'latitude': float(branch.get('latitude', 0)),
                'longitude': float(branch.get('longitude', 0))
            })
    elif isinstance(bank_data, list):
        # Handle if it's already a list
        for branch in bank_data:
            flat.append({
                'bank_name': bank_name,
                'name': branch.get('name', ''),
                'address': branch.get('address', ''),
                'latitude': float(branch.get('latitude', 0)),
                'longitude': float(branch.get('longitude', 0))
            })

with open('competition_flat.json', 'w', encoding='utf-8') as f:
    json.dump(flat, f, indent=2, ensure_ascii=False)

print(f'✓ Created competition_flat.json with {len(flat)} locations')
