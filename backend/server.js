// Backend server for multi-agent orchestration
// Uses AWS Bedrock Claude for both understanding and analysis

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { getZoneCoordinates } from './zoneCoordinates.js';
import { getRandomCoordinateInZone, getAvailableZones } from './geoUtils.js';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Initialize AWS Bedrock
const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-west-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// MCP Server URL (your Docker container)
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:8000';

// Single unified endpoint - Claude handles both understanding and analysis
app.post('/api/chat', async (req, res) => {
  try {
    const { message, selectedZone, conversationHistory } = req.body;

    // Build comprehensive prompt for Claude to handle everything
    const systemPrompt = `You are an AI assistant specializing in banking branch profitability analysis for Raiffeisen Bank in Bucharest.

Your capabilities:
1. Understand user questions about branch placement, profitability, and strategy
2. Analyze zones using ML predictions and market data
3. Provide data-driven insights with specific metrics
4. Generate numeric values and explain WHY locations are profitable or not
5. Compare with competition and market conditions
6. Make actionable recommendations
7. Extract location information from user queries and provide coordinates

Location Extraction:
- When user mentions specific areas/zones (e.g., "Rahova", "Floreasca", "only area from Rahova")
- Extract the zone name AND any directional qualifiers (north, south, east, west, center)
- DO NOT use the query_database tool - just extract the zone name
- In the "coordinates" field, set:
  - "zone_name" to the extracted zone (e.g., "Rahova")
  - "sub_region" to any direction mentioned (e.g., "north", "south", "east", "west", "center") or null
- Set latitude and longitude to null - the backend will calculate based on sub_region
- Known zones include: Carol, Rahova, Titan, Floreasca, Cotroceni, Aviatorilor, Primaverii, Dorobanti, Victoriei, Baneasa, and others
- Examples: 
  - "Tell me about Rahova" → zone_name: "Rahova", sub_region: null
  - "north Rahova" → zone_name: "Rahova", sub_region: "north"
  - "eastern Floreasca" → zone_name: "Floreasca", sub_region: "east"

Context:
- Selected Zone: ${selectedZone || 'None - user asking general question'}
- Available data: 61 Bucharest neighborhoods with ML suitability predictions, population density, foot traffic, competition data
- Raiffeisen locations: 48 branches, 309 ATMs
- Competition: 75 branches, 246 ATMs from other banks

When analyzing a zone, provide:
1. Suitability index (0-100)
2. Expected monthly profit estimate (in EUR)
3. Market share potential (%)
4. Competition intensity (low/medium/high)
5. Key growth factors (population, traffic, density)
6. Specific recommendations with reasoning

IMPORTANT OUTPUT RULES:
- Return ONLY valid JSON. Do not include any text before or after the JSON object.
- DO NOT include implementation timelines, deployment phases, or time-based rollout plans
- Focus on analysis, insights, and recommendations only
- Avoid dates, quarters, or timeframes in your response

CRITICAL: Your entire response must be ONLY the JSON object below. No explanations, no markdown, just pure JSON.

MANDATORY: Always include the "coordinates" field in your response(try to be as specific as possible using the input prompt), even if no location is mentioned. If no location is mentioned, set all coordinate values to null.

Return this exact JSON structure:
{
  "response": "Your detailed analysis as readable text with paragraphs separated by \\n\\n. Use **text** for bold emphasis.",
  "coordinates": {
    "latitude": <number or null>,
    "longitude": <number or null>,
    "zone_name": "<extracted zone name or null>",
    "sub_region": "<north|south|east|west|center or null>",
    "bounds": {
      "min_lat": <number or null>,
      "min_lng": <number or null>,
      "max_lat": <number or null>,
      "max_lng": <number or null>
    }
  },
  "metrics": {
    "suitability_index": <number 0-100>,
    "expected_profit": <number in EUR>,
    "market_share": <number 0-100>,
    "competition_level": "low|medium|high",
    "population_density": <number>,
    "foot_traffic": <number>
  },
  "recommendations": ["Array of 4-6 specific actionable recommendations"],
  "reasoning": "Brief WHY summary explaining key profitability factors",
  "chartData": {
    "type": "radar",
    "title": "Zone Analysis Comparison",
    "labels": ["Population Density", "Foot Traffic", "Income Level", "Competition Gap", "Growth Potential", "Accessibility"],
    "datasets": [
      {
        "label": "Current Zone Metrics",
        "data": [<6 numbers 0-100>],
        "backgroundColor": "rgba(255, 193, 7, 0.2)",
        "borderColor": "rgba(255, 193, 7, 1)",
        "borderWidth": 2
      },
      {
        "label": "Ideal Branch Location",
        "data": [80, 85, 75, 70, 80, 85],
        "backgroundColor": "rgba(40, 167, 69, 0.2)",
        "borderColor": "rgba(40, 167, 69, 1)",
        "borderWidth": 2
      }
    ]
  }
}

For bar charts comparing multiple zones, use type "bar" with labels as zone names.
For trends over time, use type "line".
For market share breakdown, use type "pie".
`;
    // Prepare conversation messages
    const messages = [
      ...(conversationHistory || []),
      {
        role: 'user',
        content: message
      }
    ];

    // Call Claude via Bedrock (using Sonnet 4)
    const claudePayload = {
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 4000,
      system: systemPrompt,
      messages: messages,
      temperature: 0.5
      // Tools disabled for now - using simple zone name extraction
      // tools: [...]
    };

    const command = new InvokeModelCommand({
      modelId: 'us.anthropic.claude-sonnet-4-20250514-v1:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(claudePayload)
    });

    console.log(`📨 Processing chat request for zone: ${selectedZone || 'general'}`);
    const bedrockResponse = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(bedrockResponse.body));
    
    // Check if Claude wants to use tools
    if (responseBody.stop_reason === 'tool_use') {
      console.log('🔧 Claude requested tool use');
      
      // Execute tools and continue conversation
      const toolResults = [];
      for (const content of responseBody.content) {
        if (content.type === 'tool_use') {
          console.log(`  → Calling tool: ${content.name}`);
          const toolResult = await executeMCPTool(content.name, content.input);
          toolResults.push({
            type: 'tool_result',
            tool_use_id: content.id,
            content: toolResult
          });
        }
      }
      
      // Continue conversation with tool results
      const followUpPayload = {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [
          ...messages,
          { role: 'assistant', content: responseBody.content },
          { role: 'user', content: toolResults }
        ],
        temperature: 0.5,
        tools: claudePayload.tools
      };
      
      const followUpCommand = new InvokeModelCommand({
        modelId: 'us.anthropic.claude-sonnet-4-20250514-v1:0',
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(followUpPayload)
      });
      
      const followUpResponse = await bedrockClient.send(followUpCommand);
      const followUpBody = JSON.parse(new TextDecoder().decode(followUpResponse.body));
      
      // Extract final text response
      let claudeText = followUpBody.content.find(c => c.type === 'text')?.text || '';
      console.log('✅ Claude response received (after tool use)');
      console.log('Raw response:', claudeText.substring(0, 500)); // Debug: show first 500 chars
      
      // Clean and parse response
      claudeText = claudeText.trim();
      
      // If response is empty or too short, handle gracefully
      if (!claudeText || claudeText.length < 10) {
        console.log('⚠️ Empty or very short response from Claude');
        res.json({
          response: 'I processed your request but encountered an issue generating the response. Please try rephrasing your question.',
          coordinates: null,
          metrics: {},
          recommendations: [],
          reasoning: ''
        });
        return;
      }
      
      if (claudeText.startsWith('```json')) {
        claudeText = claudeText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (claudeText.startsWith('```')) {
        claudeText = claudeText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      let finalResponse;
      try {
        finalResponse = JSON.parse(claudeText);
        console.log('✅ Successfully parsed JSON response');
        
        // Enhance with actual coordinates if zone name was extracted
        if (finalResponse.coordinates?.zone_name) {
          // Use random coordinate generator from actual polygon data
          const coords = getRandomCoordinateInZone(
            finalResponse.coordinates.zone_name,
            finalResponse.coordinates.sub_region
          );
          if (coords) {
            finalResponse.coordinates = {
              ...finalResponse.coordinates,
              latitude: coords.latitude,
              longitude: coords.longitude,
              bounds: coords.bounds
            };
            console.log(`📍 Random coordinates generated for ${coords.zone_name}${coords.sub_region ? ` (${coords.sub_region})` : ''}: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
          }
        }
      } catch (e) {
        console.error('❌ JSON parse error:', e.message);
        console.log('Failed to parse text (first 500 chars):', claudeText.substring(0, 500));
        
        // Return text response wrapped in proper format
        finalResponse = {
          response: claudeText,
          coordinates: null,
          metrics: {},
          recommendations: extractRecommendations(claudeText),
          reasoning: extractReasoning(claudeText)
        };
      }

      res.json(finalResponse);
      return;
    }
    
    // Extract Claude's response (no tool use)
    let claudeText = responseBody.content[0].text;
    console.log('✅ Claude response received');
    console.log('Raw response length:', claudeText.length);

    // Clean up the response - remove markdown code blocks if present
    claudeText = claudeText.trim();
    if (claudeText.startsWith('```json')) {
      claudeText = claudeText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (claudeText.startsWith('```')) {
      claudeText = claudeText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    // Try to parse as JSON if Claude followed format
    let finalResponse;
    try {
      finalResponse = JSON.parse(claudeText);
      console.log('✅ Successfully parsed JSON response');
      
      // Ensure coordinates field exists
      if (!finalResponse.coordinates) {
        finalResponse.coordinates = {
          latitude: null,
          longitude: null,
          zone_name: null,
          sub_region: null,
          bounds: null
        };
      }
      
      // If coordinates.zone_name is missing but response mentions a zone, try to extract it
      if (!finalResponse.coordinates.zone_name && finalResponse.response) {
        const extractedLocation = extractLocationFromText(finalResponse.response, message);
        if (extractedLocation) {
          finalResponse.coordinates.zone_name = extractedLocation.zone_name;
          finalResponse.coordinates.sub_region = extractedLocation.sub_region;
          console.log(`🔍 Extracted location from text: ${extractedLocation.zone_name}${extractedLocation.sub_region ? ` (${extractedLocation.sub_region})` : ''}`);
        }
      }
      
      // Enhance with actual coordinates if zone name was extracted
      if (finalResponse.coordinates?.zone_name) {
        // Use random coordinate generator from actual polygon data
        const coords = getRandomCoordinateInZone(
          finalResponse.coordinates.zone_name,
          finalResponse.coordinates.sub_region
        );
        if (coords) {
          finalResponse.coordinates = {
            ...finalResponse.coordinates,
            latitude: coords.latitude,
            longitude: coords.longitude,
            bounds: coords.bounds
          };
          console.log(`📍 Random coordinates generated for ${coords.zone_name}${coords.sub_region ? ` (${coords.sub_region})` : ''}: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
        }
      }
    } catch (e) {
      console.error('❌ JSON parse error:', e.message);
      console.log('First 200 chars:', claudeText.substring(0, 200));
      
      // If not JSON, wrap text response
      finalResponse = {
        response: claudeText,
        metrics: {},
        recommendations: extractRecommendations(claudeText),
        reasoning: extractReasoning(claudeText)
      };
    }

    // If zone specified, try to get MCP predictions
    if (selectedZone) {
      try {
        const mcpData = await getMCPPrediction(selectedZone);
        if (mcpData) {
          finalResponse.metrics = { ...mcpData, ...finalResponse.metrics };
          console.log(`📊 MCP data added for ${selectedZone}`);
        }
      } catch (error) {
        console.error('MCP Server Error:', error.message);
        // Continue without MCP data
      }
    }

    // Debug: Log what we're sending
    console.log('📤 Sending response with coordinates:', JSON.stringify(finalResponse.coordinates, null, 2));

    res.json(finalResponse);
  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({ 
      error: error.message,
      response: 'Sorry, I encountered an error processing your request. Please try again.'
    });
  }
});

// Helper: Extract location from text (fallback if Claude doesn't use coordinates field)
function extractLocationFromText(responseText, userMessage) {
  // Common zone names in Bucharest
  const knownZones = [
    'Rahova', 'Carol', 'Titan', 'Floreasca', 'Cotroceni', 'Aviatorilor', 'Primaverii',
    'Dorobanti', 'Victoriei', 'Baneasa', 'Pipera', 'Vitan', 'Tineretului', 'Unirii',
    'Dristor', 'Colentina', 'Pantelimon', 'Militari', 'Drumul Taberei', 'Ghencea'
  ];
  
  const directions = ['north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest', 'northern', 'southern', 'eastern', 'western'];
  
  // Check user message first (more reliable)
  const searchText = (userMessage + ' ' + responseText).toLowerCase();
  
  let foundZone = null;
  let foundDirection = null;
  
  // Find zone name
  for (const zone of knownZones) {
    const regex = new RegExp(`\\b${zone.toLowerCase()}\\b`, 'i');
    if (regex.test(searchText)) {
      foundZone = zone;
      break;
    }
  }
  
  // Find direction
  if (foundZone) {
    for (const dir of directions) {
      const regex = new RegExp(`\\b${dir}\\b\\s+${foundZone.toLowerCase()}|${foundZone.toLowerCase()}\\s+${dir}`, 'i');
      if (regex.test(searchText)) {
        // Normalize direction
        foundDirection = dir.replace('ern', ''); // northern -> north
        break;
      }
    }
  }
  
  if (foundZone) {
    return {
      zone_name: foundZone,
      sub_region: foundDirection
    };
  }
  
  return null;
}

// Helper: Execute MCP tool (simplified - direct implementation for critical tools)
async function executeMCPTool(toolName, toolArgs) {
  try {
    // For now, implement query_database directly here
    // In production, you'd call the MCP server via stdio or create a REST wrapper
    
    if (toolName === 'query_database') {
      // This would need pg-promise or similar for actual DB access
      // For now, return mock data or call a simple endpoint
      console.log('⚠️  query_database tool - would execute:', toolArgs.query);
      
      // Mock response for Rahova example
      if (toolArgs.query.toLowerCase().includes('rahova')) {
        return JSON.stringify({
          name: 'Rahova',
          latitude: 44.4097,
          longitude: 26.0437,
          bbox_min_lat: 44.4050,
          bbox_min_lng: 26.0380,
          bbox_max_lat: 44.4145,
          bbox_max_lng: 26.0495
        });
      }
      
      return JSON.stringify({ error: 'Database query not fully implemented yet. Please use zone name directly.' });
    }
    
    if (toolName === 'get_zone_details') {
      return await getMCPPrediction(toolArgs.zone_name);
    }
    
    return `Tool ${toolName} not implemented in backend yet`;
  } catch (error) {
    console.error(`Tool execution error for ${toolName}:`, error.message);
    return `Error: ${error.message}`;
  }
}

// Helper: Get MCP prediction for a specific zone
async function getMCPPrediction(zoneName) {
  try {
    const response = await fetch(`${MCP_SERVER_URL}/predictions/${encodeURIComponent(zoneName)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
    return null;
  } catch (error) {
    console.error(`MCP fetch error for ${zoneName}:`, error.message);
    return null;
  }
}

// Helper: Extract recommendations from text
function extractRecommendations(text) {
  // Simple extraction - you can make this smarter
  const lines = text.split('\n');
  const recommendations = lines
    .filter(line => line.trim().match(/^[-•*]\s+|^\d+\.\s+/))
    .map(line => line.replace(/^[-•*]\s+|^\d+\.\s+/, '').trim())
    .filter(line => line.length > 0);
  
  return recommendations.length > 0 ? recommendations : ['Review analysis for insights'];
}

// Helper: Extract reasoning
function extractReasoning(text) {
  // Extract WHY explanations
  const whyMatch = text.match(/(?:because|due to|reason|why)[^.]*\./gi);
  return whyMatch ? whyMatch.join(' ') : 'See detailed analysis above';
}

app.listen(PORT, () => {
  console.log(`🚀 Agent server running on port ${PORT}`);
  console.log(`📊 MCP Server: ${MCP_SERVER_URL}`);
  console.log(`☁️  AWS Bedrock: ${process.env.AWS_ACCESS_KEY_ID ? 'Configured ✅' : 'NOT configured ❌'}`);
  console.log(`🤖 Using: Claude Sonnet 4 (single-agent architecture)`);
});

export default app;
