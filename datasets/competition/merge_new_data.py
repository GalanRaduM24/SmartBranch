import json

# Load existing competition_flat.json
with open('competition_flat.json', 'r', encoding='utf-8') as f:
    existing_data = json.load(f)

print(f"Existing competition branches: {len(existing_data)}")

# Load new BCR branches
with open('competition_bcr.json', 'r', encoding='utf-8') as f:
    bcr_data = json.load(f)

# Load new ING branches
with open('competition_ing.json', 'r', encoding='utf-8') as f:
    ing_data = json.load(f)

# Convert BCR branches to flat format
bcr_branches = []
for branch in bcr_data['branches']:
    bcr_branches.append({
        'bank_name': 'BCR',
        'name': branch['name'],
        'address': branch['address'],
        'latitude': float(branch['latitude']) if branch['latitude'] else 0,
        'longitude': float(branch['longitude']) if branch['longitude'] else 0
    })

print(f"New BCR branches: {len(bcr_branches)}")

# Convert ING branches to flat format
ing_branches = []
for branch in ing_data['branches']:
    ing_branches.append({
        'bank_name': 'ING',
        'name': branch['name'],
        'address': branch['address'],
        'latitude': float(branch['latitude']) if branch['latitude'] else 0,
        'longitude': float(branch['longitude']) if branch['longitude'] else 0
    })

print(f"New ING branches: {len(ing_branches)}")

# Merge all data
merged_data = existing_data + bcr_branches + ing_branches

print(f"Total branches after merge: {len(merged_data)}")

# Save merged data
with open('competition_flat.json', 'w', encoding='utf-8') as f:
    json.dump(merged_data, f, indent=2, ensure_ascii=False)

print("✅ Successfully merged BCR and ING branches into competition_flat.json")

# Now handle ATMs
print("\n--- Processing ATMs ---")

# Load existing BT ATMs
with open('bt_atms_flat.json', 'r', encoding='utf-8') as f:
    existing_atms = json.load(f)

print(f"Existing BT ATMs: {len(existing_atms)}")

# Load BCR ATMs
with open('bcr_atms.json', 'r', encoding='utf-8') as f:
    bcr_atms_data = json.load(f)

# Check if ING ATMs file exists
try:
    with open('ing_atms.json', 'r', encoding='utf-8') as f:
        ing_atms_data = json.load(f)
    has_ing_atms = True
except FileNotFoundError:
    print("⚠️  ing_atms.json not found, skipping ING ATMs")
    ing_atms_data = {'atms': []}
    has_ing_atms = False

# Convert BCR ATMs to flat format
bcr_atms = []
for atm in bcr_atms_data['atms']:
    bcr_atms.append({
        'bank_name': 'BCR',
        'name': atm['name'],
        'address': atm['address'],
        'latitude': float(atm['latitude']) if atm['latitude'] else 0,
        'longitude': float(atm['longitude']) if atm['longitude'] else 0
    })

print(f"New BCR ATMs: {len(bcr_atms)}")

# Convert ING ATMs to flat format (if exists)
ing_atms = []
if has_ing_atms:
    for atm in ing_atms_data.get('atms', []):
        ing_atms.append({
            'bank_name': 'ING',
            'name': atm.get('name', 'ATM'),
            'address': atm.get('address', ''),
            'latitude': float(atm['latitude']) if atm.get('latitude') else 0,
            'longitude': float(atm['longitude']) if atm.get('longitude') else 0
        })
    print(f"New ING ATMs: {len(ing_atms)}")

# Merge all ATMs
all_atms = existing_atms + bcr_atms + ing_atms

print(f"Total ATMs after merge: {len(all_atms)}")

# Save merged ATMs
with open('competition_atms_flat.json', 'w', encoding='utf-8') as f:
    json.dump(all_atms, f, indent=2, ensure_ascii=False)

print("✅ Successfully created competition_atms_flat.json with all ATMs")

print("\n=== Summary ===")
print(f"Total competition branches: {len(merged_data)}")
print(f"Total competition ATMs: {len(all_atms)}")
print("\nNext steps:")
print("1. Add ing.png icon to frontend/src/components/")
print("2. Update MapView.js to load competition_atms_flat.json")
print("3. Update MapView.js to handle ING bank icons")
