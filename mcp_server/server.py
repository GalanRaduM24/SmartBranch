"""
MCP Server for Raiffeisen Decision Support System
Provides tools for Bedrock Agents to query data and ML models
"""
import os
import json
import pickle
from pathlib import Path
from typing import Any, Sequence
import asyncio

import pandas as pd
import numpy as np
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor

# MCP SDK
from mcp.server import Server
from mcp.types import Tool, TextContent, ImageContent, EmbeddedResource
import mcp.server.stdio

# Load environment
load_dotenv()

# Paths
BASE_DIR = Path(__file__).parent.parent
MODELS_DIR = BASE_DIR / 'ml' / 'models'
DATA_DIR = BASE_DIR / 'ml' / 'data'

# Feature columns (must match training)
FEATURE_COLS = [
    'growth_score', 'area_km2', 'raiffeisen_atm_count', 
    'raiffeisen_branch_count', 'raiffeisen_total',
    'competitor_count', 'competitor_brands',
    'avg_density', 'max_density',
    'avg_foot_traffic', 'max_foot_traffic',
    'raiffeisen_density', 'competitor_density',
    'market_share', 'saturation_index', 'competition_intensity'
]

# Global storage
class ServerState:
    def __init__(self):
        self.regressor = None
        self.classifier = None
        self.shap_explainer = None
        self.features_df = None
        self.db_config = {
            'host': os.getenv('SUPABASE_HOST', os.getenv('SUPABASE_DB_HOST')),
            'port': os.getenv('SUPABASE_PORT', os.getenv('SUPABASE_DB_PORT', '5432')),
            'database': os.getenv('SUPABASE_DB', os.getenv('SUPABASE_DB_NAME', 'postgres')),
            'user': os.getenv('SUPABASE_USER', os.getenv('SUPABASE_DB_USER')),
            'password': os.getenv('SUPABASE_PASSWORD', os.getenv('SUPABASE_DB_PASSWORD'))
        }

state = ServerState()

# Initialize MCP server
app = Server("raiffeisen-mcp")

# ========== Helper Functions ==========

def load_models():
    """Load ML models into memory"""
    print("🚀 Loading ML models...")
    
    with open(MODELS_DIR / 'si_regressor.pkl', 'rb') as f:
        state.regressor = pickle.load(f)
    print("✓ Loaded SI regressor")
    
    with open(MODELS_DIR / 'action_classifier.pkl', 'rb') as f:
        state.classifier = pickle.load(f)
    print("✓ Loaded action classifier")
    
    with open(MODELS_DIR / 'shap_explainer.pkl', 'rb') as f:
        state.shap_explainer = pickle.load(f)
    print("✓ Loaded SHAP explainer")
    
    state.features_df = pd.read_csv(DATA_DIR / 'features_with_si.csv')
    print(f"✓ Loaded features for {len(state.features_df)} zones")

def get_db_connection():
    """Get Supabase database connection"""
    return psycopg2.connect(**state.db_config)

def get_feature_contributions(zone_row, shap_values_row):
    """Get SHAP feature contributions"""
    contributions = {}
    for i, col in enumerate(FEATURE_COLS):
        contributions[col] = {
            'value': float(zone_row[col]),
            'shap_impact': float(shap_values_row[i])
        }
    return dict(sorted(
        contributions.items(), 
        key=lambda x: abs(x[1]['shap_impact']), 
        reverse=True
    ))

# ========== MCP Tool Definitions ==========

@app.list_tools()
async def list_tools() -> list[Tool]:
    """List all available tools for Bedrock agents"""
    return [
        Tool(
            name="get_zone_details",
            description="Get comprehensive details about a specific zone including predictions, competitors, demographics",
            inputSchema={
                "type": "object",
                "properties": {
                    "zone_name": {
                        "type": "string",
                        "description": "Name of the zone (e.g., 'Carol', 'Titan', 'Floreasca')"
                    }
                },
                "required": ["zone_name"]
            }
        ),
        Tool(
            name="predict_suitability",
            description="Predict suitability index and recommendation (Skip/ATM/Branch) for zones",
            inputSchema={
                "type": "object",
                "properties": {
                    "zone_names": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of zone names to predict. If empty, predicts all zones"
                    }
                }
            }
        ),
        Tool(
            name="get_competitor_analysis",
            description="Analyze competitor presence and market share in a zone",
            inputSchema={
                "type": "object",
                "properties": {
                    "zone_name": {
                        "type": "string",
                        "description": "Zone name to analyze"
                    }
                },
                "required": ["zone_name"]
            }
        ),
        Tool(
            name="find_optimal_locations",
            description="Find optimal locations for new branches/ATMs based on constraints",
            inputSchema={
                "type": "object",
                "properties": {
                    "budget": {
                        "type": "integer",
                        "description": "Number of new locations to recommend",
                        "default": 5
                    },
                    "min_suitability": {
                        "type": "number",
                        "description": "Minimum suitability index (0-1)",
                        "default": 0.4
                    },
                    "max_competitors": {
                        "type": "integer",
                        "description": "Maximum number of competitors allowed"
                    }
                }
            }
        ),
        Tool(
            name="get_market_overview",
            description="Get overall market summary: total zones, coverage, top opportunities",
            inputSchema={
                "type": "object",
                "properties": {}
            }
        ),
        Tool(
            name="compare_zones",
            description="Compare multiple zones side-by-side",
            inputSchema={
                "type": "object",
                "properties": {
                    "zone_names": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of zone names to compare"
                    }
                },
                "required": ["zone_names"]
            }
        ),
        Tool(
            name="identify_underserved_zones",
            description="Find zones with high growth potential but low Raiffeisen presence",
            inputSchema={
                "type": "object",
                "properties": {
                    "min_growth_score": {
                        "type": "number",
                        "description": "Minimum growth score (0-1)",
                        "default": 0.3
                    },
                    "max_raiffeisen_locations": {
                        "type": "integer",
                        "description": "Maximum existing Raiffeisen locations",
                        "default": 2
                    }
                }
            }
        ),
        Tool(
            name="query_database",
            description="Run custom SQL query on Supabase database for detailed analysis",
            inputSchema={
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "SQL SELECT query (read-only)"
                    }
                },
                "required": ["query"]
            }
        ),
        Tool(
            name="get_zone_coordinates",
            description="Extract geographic coordinates (lat/lng) for a zone or area. Use fuzzy matching to find zones by partial name. Returns center point and bounding box coordinates.",
            inputSchema={
                "type": "object",
                "properties": {
                    "area_name": {
                        "type": "string",
                        "description": "Name or partial name of the area/zone (e.g., 'Rahova', 'Titan', 'Carol')"
                    }
                },
                "required": ["area_name"]
            }
        )
    ]

# ========== Tool Implementations ==========

@app.call_tool()
async def call_tool(name: str, arguments: Any) -> Sequence[TextContent]:
    """Handle tool calls from Bedrock agents"""
    
    if name == "get_zone_details":
        zone_name = arguments["zone_name"]
        
        # Get zone from features
        zone = state.features_df[state.features_df['zone_name'] == zone_name]
        if len(zone) == 0:
            return [TextContent(type="text", text=f"Zone '{zone_name}' not found")]
        
        zone = zone.iloc[0]
        
        # Get prediction
        X = pd.DataFrame([zone[FEATURE_COLS]]).fillna(0)
        si_pred = float(state.regressor.predict(X)[0])
        action_pred = state.classifier.predict(X)[0]
        action_proba = state.classifier.predict_proba(X)[0]
        confidence = float(action_proba.max())
        
        # Get competitors from DB
        conn = get_db_connection()
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("""
                SELECT bank_name, name, address 
                FROM competitors 
                WHERE zone_id = (SELECT id FROM zones WHERE name = %s)
            """, (zone_name,))
            competitors = cur.fetchall()
            
            cur.execute("""
                SELECT type, name, address 
                FROM branches 
                WHERE zone_id = (SELECT id FROM zones WHERE name = %s)
            """, (zone_name,))
            raiffeisen = cur.fetchall()
        conn.close()
        
        result = {
            "zone_name": zone_name,
            "suitability_index": si_pred,
            "recommendation": action_pred,
            "confidence": confidence,
            "metrics": {
                "growth_score": float(zone['growth_score']),
                "area_km2": float(zone['area_km2']),
                "avg_density": float(zone['avg_density']),
                "avg_foot_traffic": float(zone['avg_foot_traffic']),
                "market_share": float(zone['market_share']),
                "saturation_index": float(zone['saturation_index'])
            },
            "current_presence": {
                "raiffeisen_atms": int(zone['raiffeisen_atm_count']),
                "raiffeisen_branches": int(zone['raiffeisen_branch_count']),
                "raiffeisen_total": int(zone['raiffeisen_total']),
                "raiffeisen_locations": raiffeisen
            },
            "competition": {
                "competitor_count": int(zone['competitor_count']),
                "competitor_brands": int(zone['competitor_brands']),
                "competitor_locations": competitors
            }
        }
        
        return [TextContent(type="text", text=json.dumps(result, indent=2))]
    
    elif name == "predict_suitability":
        zone_names = arguments.get("zone_names", [])
        
        # Filter zones
        df = state.features_df
        if zone_names:
            df = df[df['zone_name'].isin(zone_names)]
        
        # Predict
        X = df[FEATURE_COLS].fillna(0)
        si_predictions = state.regressor.predict(X)
        action_predictions = state.classifier.predict(X)
        action_probabilities = state.classifier.predict_proba(X)
        
        results = []
        for i, (idx, row) in enumerate(df.iterrows()):
            results.append({
                "zone_name": row['zone_name'],
                "suitability_index": float(si_predictions[i]),
                "recommendation": action_predictions[i],
                "confidence": float(action_probabilities[i].max()),
                "growth_score": float(row['growth_score']),
                "current_presence": int(row['raiffeisen_total']),
                "competitors": int(row['competitor_count'])
            })
        
        # Sort by SI descending
        results.sort(key=lambda x: x['suitability_index'], reverse=True)
        
        return [TextContent(type="text", text=json.dumps(results, indent=2))]
    
    elif name == "get_competitor_analysis":
        zone_name = arguments["zone_name"]
        
        conn = get_db_connection()
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("""
                SELECT 
                    bank_name,
                    COUNT(*) as location_count,
                    ARRAY_AGG(name) as locations
                FROM competitors
                WHERE zone_id = (SELECT id FROM zones WHERE name = %s)
                GROUP BY bank_name
                ORDER BY location_count DESC
            """, (zone_name,))
            competitors_by_bank = cur.fetchall()
        conn.close()
        
        zone = state.features_df[state.features_df['zone_name'] == zone_name].iloc[0]
        
        result = {
            "zone_name": zone_name,
            "total_competitors": int(zone['competitor_count']),
            "competitor_brands": int(zone['competitor_brands']),
            "raiffeisen_total": int(zone['raiffeisen_total']),
            "market_share": float(zone['market_share']),
            "competitors_by_bank": competitors_by_bank
        }
        
        return [TextContent(type="text", text=json.dumps(result, indent=2))]
    
    elif name == "find_optimal_locations":
        budget = arguments.get("budget", 5)
        min_si = arguments.get("min_suitability", 0.4)
        max_comp = arguments.get("max_competitors")
        
        df = state.features_df.copy()
        
        # Apply filters
        df = df[df['suitability_index'] >= min_si]
        if max_comp is not None:
            df = df[df['competitor_count'] <= max_comp]
        
        # Sort by SI
        df = df.sort_values('suitability_index', ascending=False).head(budget)
        
        results = []
        for _, row in df.iterrows():
            results.append({
                "rank": len(results) + 1,
                "zone_name": row['zone_name'],
                "suitability_index": float(row['suitability_index']),
                "recommendation": row['recommendation'],
                "rationale": {
                    "growth_score": float(row['growth_score']),
                    "avg_density": float(row['avg_density']),
                    "market_share": float(row['market_share']),
                    "current_raiffeisen": int(row['raiffeisen_total']),
                    "competitors": int(row['competitor_count'])
                }
            })
        
        return [TextContent(type="text", text=json.dumps(results, indent=2))]
    
    elif name == "get_market_overview":
        df = state.features_df
        
        overview = {
            "total_zones": len(df),
            "coverage": {
                "zones_with_raiffeisen": int((df['raiffeisen_total'] > 0).sum()),
                "zones_without_raiffeisen": int((df['raiffeisen_total'] == 0).sum()),
                "total_raiffeisen_locations": int(df['raiffeisen_total'].sum()),
                "total_competitor_locations": int(df['competitor_count'].sum())
            },
            "recommendations": {
                "branch": int((df['recommendation'] == 'Branch').sum()),
                "atm": int((df['recommendation'] == 'ATM').sum()),
                "skip": int((df['recommendation'] == 'Skip').sum())
            },
            "top_opportunities": df.nlargest(5, 'suitability_index')[
                ['zone_name', 'suitability_index', 'recommendation', 'growth_score']
            ].to_dict(orient='records'),
            "market_stats": {
                "avg_market_share": float(df['market_share'].mean()),
                "avg_suitability": float(df['suitability_index'].mean()),
                "avg_growth_score": float(df['growth_score'].mean())
            }
        }
        
        return [TextContent(type="text", text=json.dumps(overview, indent=2))]
    
    elif name == "compare_zones":
        zone_names = arguments["zone_names"]
        
        df = state.features_df[state.features_df['zone_name'].isin(zone_names)]
        
        comparison = df[[
            'zone_name', 'suitability_index', 'recommendation',
            'growth_score', 'area_km2', 'raiffeisen_total', 'competitor_count',
            'avg_density', 'avg_foot_traffic', 'market_share'
        ]].to_dict(orient='records')
        
        return [TextContent(type="text", text=json.dumps(comparison, indent=2))]
    
    elif name == "identify_underserved_zones":
        min_growth = arguments.get("min_growth_score", 0.3)
        max_raiff = arguments.get("max_raiffeisen_locations", 2)
        
        df = state.features_df[
            (state.features_df['growth_score'] >= min_growth) &
            (state.features_df['raiffeisen_total'] <= max_raiff)
        ].sort_values('suitability_index', ascending=False)
        
        results = df[[
            'zone_name', 'suitability_index', 'recommendation',
            'growth_score', 'raiffeisen_total', 'competitor_count', 'market_share'
        ]].head(10).to_dict(orient='records')
        
        return [TextContent(type="text", text=json.dumps(results, indent=2))]
    
    elif name == "query_database":
        query = arguments["query"]
        
        # Security: Only allow SELECT
        if not query.strip().upper().startswith("SELECT"):
            return [TextContent(type="text", text="Error: Only SELECT queries allowed")]
        
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(query)
                results = cur.fetchall()
            conn.close()
            
            return [TextContent(type="text", text=json.dumps(results, indent=2, default=str))]
        except Exception as e:
            conn.close()
            return [TextContent(type="text", text=f"Query error: {str(e)}")]
    
    elif name == "get_zone_coordinates":
        area_name = arguments["area_name"].strip()
        
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                # Try exact match first
                cur.execute("""
                    SELECT 
                        name,
                        bbox_min_lng,
                        bbox_min_lat,
                        bbox_max_lng,
                        bbox_max_lat,
                        (bbox_min_lng + bbox_max_lng) / 2.0 as center_lng,
                        (bbox_min_lat + bbox_max_lat) / 2.0 as center_lat
                    FROM zones
                    WHERE LOWER(name) = LOWER(%s)
                """, (area_name,))
                result = cur.fetchone()
                
                # If no exact match, try fuzzy match (case-insensitive LIKE)
                if not result:
                    cur.execute("""
                        SELECT 
                            name,
                            bbox_min_lng,
                            bbox_min_lat,
                            bbox_max_lng,
                            bbox_max_lat,
                            (bbox_min_lng + bbox_max_lng) / 2.0 as center_lng,
                            (bbox_min_lat + bbox_max_lat) / 2.0 as center_lat
                        FROM zones
                        WHERE LOWER(name) LIKE LOWER(%s)
                        ORDER BY LENGTH(name)
                        LIMIT 1
                    """, (f'%{area_name}%',))
                    result = cur.fetchone()
                
                conn.close()
                
                if result:
                    coordinates = {
                        "zone_name": result['name'],
                        "center": {
                            "latitude": float(result['center_lat']),
                            "longitude": float(result['center_lng'])
                        },
                        "bounding_box": {
                            "min_latitude": float(result['bbox_min_lat']),
                            "min_longitude": float(result['bbox_min_lng']),
                            "max_latitude": float(result['bbox_max_lat']),
                            "max_longitude": float(result['bbox_max_lng'])
                        }
                    }
                    return [TextContent(type="text", text=json.dumps(coordinates, indent=2))]
                else:
                    return [TextContent(type="text", text=json.dumps({
                        "error": f"Zone '{area_name}' not found",
                        "suggestion": "Try a different zone name or check spelling"
                    }, indent=2))]
                    
        except Exception as e:
            conn.close()
            return [TextContent(type="text", text=f"Database error: {str(e)}")]
    
    else:
        return [TextContent(type="text", text=f"Unknown tool: {name}")]

# ========== Server Startup ==========

async def main():
    """Run MCP server"""
    # Load models on startup
    load_models()
    
    # Run server
    async with mcp.server.stdio.stdio_server() as (read_stream, write_stream):
        await app.run(
            read_stream,
            write_stream,
            app.create_initialization_options()
        )

if __name__ == "__main__":
    asyncio.run(main())
