"""
Test MCP Server Tools
"""
import sys
sys.path.insert(0, 'c:\\Users\\radum\\Desktop\\Raiffeisen_final')

import asyncio
import json
from mcp_server.server import call_tool, load_models

async def test_tools():
    """Test all MCP tools"""
    
    print("=" * 80)
    print("🧪 TESTING MCP SERVER TOOLS")
    print("=" * 80)
    
    # Load models first
    load_models()
    
    # Test 1: Get zone details
    print("\n1️⃣ Testing: get_zone_details")
    result = await call_tool(
        "get_zone_details",
        {"zone_name": "Carol"}
    )
    print(result[0].text[:500] + "...")
    
    # Test 2: Predict suitability
    print("\n2️⃣ Testing: predict_suitability (top 5)")
    result = await call_tool(
        "predict_suitability",
        {"zone_names": []}  # Empty = all zones
    )
    data = json.loads(result[0].text)
    print(f"Total predictions: {len(data)}")
    print("\nTop 5:")
    for zone in data[:5]:
        print(f"  • {zone['zone_name']}: SI={zone['suitability_index']:.3f}, {zone['recommendation']}")
    
    # Test 3: Find optimal locations
    print("\n3️⃣ Testing: find_optimal_locations (budget=3)")
    result = await call_tool(
        "find_optimal_locations",
        {"budget": 3, "min_suitability": 0.5}
    )
    data = json.loads(result[0].text)
    for loc in data:
        print(f"  Rank {loc['rank']}: {loc['zone_name']} (SI: {loc['suitability_index']:.3f})")
    
    # Test 4: Market overview
    print("\n4️⃣ Testing: get_market_overview")
    result = await call_tool(
        "get_market_overview",
        {}
    )
    data = json.loads(result[0].text)
    print(f"  Total zones: {data['total_zones']}")
    print(f"  Coverage: {data['coverage']['zones_with_raiffeisen']}/{data['total_zones']} zones")
    print(f"  Recommendations: {data['recommendations']['branch']} Branch, {data['recommendations']['atm']} ATM, {data['recommendations']['skip']} Skip")
    
    # Test 5: Identify underserved
    print("\n5️⃣ Testing: identify_underserved_zones")
    result = await call_tool(
        "identify_underserved_zones",
        {"min_growth_score": 0.4, "max_raiffeisen_locations": 1}
    )
    data = json.loads(result[0].text)
    print(f"  Found {len(data)} underserved zones:")
    for zone in data[:3]:
        print(f"    • {zone['zone_name']}: Growth={zone['growth_score']:.2f}, SI={zone['suitability_index']:.3f}")
    
    # Test 6: Compare zones
    print("\n6️⃣ Testing: compare_zones")
    result = await call_tool(
        "compare_zones",
        {"zone_names": ["Carol", "Titan", "Floreasca"]}
    )
    data = json.loads(result[0].text)
    print("\n  Zone Comparison:")
    for zone in data:
        print(f"    • {zone['zone_name']}: SI={zone['suitability_index']:.3f}, Market Share={zone['market_share']:.1%}")
    
    # Test 7: Competitor analysis
    print("\n7️⃣ Testing: get_competitor_analysis")
    result = await call_tool(
        "get_competitor_analysis",
        {"zone_name": "Carol"}
    )
    data = json.loads(result[0].text)
    print(f"  {data['zone_name']}: {data['competitor_brands']} brands, {data['total_competitors']} locations")
    print(f"  Market Share: {data['market_share']:.1%}")
    
    print("\n" + "=" * 80)
    print("✅ ALL TOOLS TESTED SUCCESSFULLY")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(test_tools())
