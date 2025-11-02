"""
Test Bedrock Agent calling local MCP server tools
"""
import os
import json
import boto3
from dotenv import load_dotenv

load_dotenv()

# Initialize Bedrock client
bedrock_runtime = boto3.client(
    'bedrock-runtime',
    region_name='us-west-2',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY')
)

CLAUDE_MODEL = 'anthropic.claude-3-5-sonnet-20241022-v2:0'

# Import MCP tools
import sys
sys.path.insert(0, 'c:\\Users\\radum\\Desktop\\Raiffeisen_final')

from mcp_server.server import call_tool, load_models
import asyncio

async def call_mcp_tool(tool_name, arguments):
    """Call MCP tool and return result"""
    result = await call_tool(tool_name, arguments)
    return json.loads(result[0].text)

def call_bedrock_with_tools(user_question, available_tools_description):
    """
    Call Bedrock Claude and let it know about available MCP tools
    Claude will tell us which tool to call
    """
    
    system_prompt = f"""You are a banking strategy analyst for Raiffeisen Bank.

You have access to these tools for analyzing branch placement data:

{available_tools_description}

When the user asks a question:
1. Decide which tool(s) to call
2. Respond with JSON: {{"tool": "tool_name", "arguments": {{...}}}}
3. After getting tool results, provide analysis

Be concise and data-driven."""

    messages = [{
        "role": "user",
        "content": user_question
    }]
    
    body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 2000,
        "system": system_prompt,
        "messages": messages
    }
    
    response = bedrock_runtime.invoke_model(
        modelId=CLAUDE_MODEL,
        body=json.dumps(body)
    )
    
    response_body = json.loads(response['body'].read())
    return response_body['content'][0]['text']

async def test_bedrock_with_mcp():
    """Test Bedrock calling MCP tools"""
    
    print("=" * 80)
    print("🤖 TESTING BEDROCK + MCP INTEGRATION")
    print("=" * 80)
    
    # Load models
    print("\n📦 Loading ML models...")
    load_models()
    
    # Available tools description for Claude
    tools_description = """
    1. get_zone_details(zone_name) - Get comprehensive zone analysis
    2. predict_suitability(zone_names=[]) - Get SI predictions for zones
    3. find_optimal_locations(budget=5, min_suitability=0.4) - Find best locations
    4. get_market_overview() - Get overall market statistics
    5. get_competitor_analysis(zone_name) - Analyze competitors in a zone
    6. identify_underserved_zones(min_growth_score=0.3) - Find high-potential zones
    """
    
    # Test questions
    test_cases = [
        {
            "question": "What are the top 3 zones for new ATM placement?",
            "expected_tool": "find_optimal_locations",
            "tool_args": {"budget": 3, "min_suitability": 0.5}
        },
        {
            "question": "Analyze the Carol zone - is it worth investing in?",
            "expected_tool": "get_zone_details",
            "tool_args": {"zone_name": "Carol"}
        },
        {
            "question": "Show me overall market statistics",
            "expected_tool": "get_market_overview",
            "tool_args": {}
        }
    ]
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n{'=' * 80}")
        print(f"TEST {i}: {test['question']}")
        print("=" * 80)
        
        # Step 1: Ask Claude what tool to use
        print("\n🧠 Asking Claude which tool to use...")
        claude_response = call_bedrock_with_tools(
            test['question'],
            tools_description
        )
        print(f"Claude's response:\n{claude_response[:300]}...")
        
        # Step 2: Execute the suggested tool
        print(f"\n🔧 Calling MCP tool: {test['expected_tool']}")
        tool_result = await call_mcp_tool(
            test['expected_tool'],
            test['tool_args']
        )
        
        print(f"\n📊 Tool Result Preview:")
        print(json.dumps(tool_result, indent=2)[:500] + "...")
        
        # Step 3: Send results back to Claude for analysis
        print("\n🧠 Asking Claude to analyze the results...")
        
        analysis_prompt = f"""
Based on this data from {test['expected_tool']}:

{json.dumps(tool_result, indent=2)}

Answer the user's question: "{test['question']}"

Provide a clear, actionable response."""
        
        final_response = call_bedrock_with_tools(
            analysis_prompt,
            tools_description
        )
        
        print(f"\n💡 FINAL ANSWER:")
        print("-" * 80)
        print(final_response)
        print("-" * 80)
        
        input("\nPress Enter to continue to next test...")
    
    print("\n" + "=" * 80)
    print("✅ BEDROCK + MCP INTEGRATION TEST COMPLETE")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(test_bedrock_with_mcp())
