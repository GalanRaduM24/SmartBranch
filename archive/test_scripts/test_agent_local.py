"""
Test Bedrock Agent with MCP Tools (Local Simulation)
Since we can't deploy to AWS, we'll simulate the agent calling MCP tools
"""
import os
import json
import boto3
from dotenv import load_dotenv
import asyncio
import sys
sys.path.insert(0, 'c:\\Users\\radum\\Desktop\\Raiffeisen_final')

from mcp_server.server import call_tool, load_models

load_dotenv()

# Bedrock client
bedrock_agent = boto3.client(
    'bedrock-agent-runtime',
    region_name='us-west-2',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY')
)

bedrock_runtime = boto3.client(
    'bedrock-runtime',
    region_name='us-west-2',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY')
)

CLAUDE_MODEL = 'anthropic.claude-3-5-sonnet-20241022-v2:0'

async def simulate_agent_workflow(user_question):
    """
    Simulate how a Bedrock Agent would work:
    1. User asks question
    2. Agent (Claude) decides which tool to call
    3. Execute MCP tool
    4. Return results to Claude
    5. Claude generates final answer
    """
    
    print("=" * 80)
    print(f"USER QUESTION: {user_question}")
    print("=" * 80)
    
    # Step 1: Agent decides which tool to use
    print("\n🤖 AGENT: Analyzing question and selecting tool...")
    
    tool_selection_prompt = f"""You are a Raiffeisen Bank analyst agent. 

Available MCP Tools:
1. get_zone_details(zone_name) - Get comprehensive zone data
2. predict_suitability(zone_names=[]) - Get SI predictions  
3. find_optimal_locations(budget=5) - Find best locations
4. get_market_overview() - Overall market stats
5. get_competitor_analysis(zone_name) - Competitor breakdown
6. identify_underserved_zones() - High-potential zones

User question: "{user_question}"

Respond with JSON only:
{{"tool": "tool_name", "arguments": {{...}}, "reasoning": "why this tool"}}"""
    
    response = bedrock_runtime.invoke_model(
        modelId=CLAUDE_MODEL,
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 500,
            "messages": [{"role": "user", "content": tool_selection_prompt}]
        })
    )
    
    agent_decision = json.loads(response['body'].read())['content'][0]['text']
    print(f"\n📋 Agent Decision:\n{agent_decision}")
    
    # Parse JSON (handle if Claude adds markdown)
    try:
        if '```json' in agent_decision:
            agent_decision = agent_decision.split('```json')[1].split('```')[0].strip()
        tool_call = json.loads(agent_decision)
    except:
        print("⚠️  Failed to parse tool selection, using default...")
        tool_call = {"tool": "get_market_overview", "arguments": {}}
    
    # Step 2: Execute MCP tool
    print(f"\n🔧 EXECUTING MCP TOOL: {tool_call['tool']}")
    print(f"   Arguments: {tool_call.get('arguments', {})}")
    
    tool_result = await call_tool(tool_call['tool'], tool_call.get('arguments', {}))
    tool_data = json.loads(tool_result[0].text)
    
    print(f"\n📊 Tool Result Preview:")
    preview = json.dumps(tool_data, indent=2)
    print(preview[:500] + "..." if len(preview) > 500 else preview)
    
    # Step 3: Agent analyzes results
    print("\n🧠 AGENT: Analyzing results and generating response...")
    
    analysis_prompt = f"""Based on this data from {tool_call['tool']}:

{json.dumps(tool_data, indent=2)[:2000]}

Answer the user's question clearly and actionably:
"{user_question}"

Provide specific recommendations with numbers."""
    
    final_response = bedrock_runtime.invoke_model(
        modelId=CLAUDE_MODEL,
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1000,
            "messages": [{"role": "user", "content": analysis_prompt}]
        })
    )
    
    agent_answer = json.loads(final_response['body'].read())['content'][0]['text']
    
    print("\n" + "=" * 80)
    print("💡 AGENT RESPONSE:")
    print("=" * 80)
    print(agent_answer)
    print("=" * 80)
    
    return agent_answer

async def main():
    """Test agent with multiple scenarios"""
    
    print("\n" + "🚀" * 40)
    print("BEDROCK AGENT + MCP TOOLS - LOCAL TEST")
    print("🚀" * 40 + "\n")
    
    # Load ML models
    print("📦 Loading ML models and database connection...")
    load_models()
    print("✅ Ready!\n")
    
    # Test scenarios
    test_questions = [
        "What are the top 3 zones where we should open new ATMs?",
        "Analyze the Carol zone - should we invest there?",
        "Which zones have high growth potential but we're not present?",
        "Give me an overall market summary for Bucharest"
    ]
    
    for i, question in enumerate(test_questions, 1):
        print(f"\n{'#' * 80}")
        print(f"TEST {i} of {len(test_questions)}")
        print(f"{'#' * 80}\n")
        
        await simulate_agent_workflow(question)
        
        if i < len(test_questions):
            input("\n⏸️  Press Enter to continue to next test...")
    
    print("\n" + "✅" * 40)
    print("ALL TESTS COMPLETE!")
    print("✅" * 40)

if __name__ == "__main__":
    asyncio.run(main())
