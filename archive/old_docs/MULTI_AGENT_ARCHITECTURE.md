# Multi-Agent Architecture Documentation

## Overview

The system uses a **two-agent architecture** for intelligent branch analysis:

1. **OpenAI GPT-4** - Conversational AI for understanding user intent
2. **Claude 3.5 Sonnet** - Analytical AI with MCP access for metrics

## Flow Diagram

```
┌─────────────┐
│    User     │
│   Input     │
└──────┬──────┘
       │
       v
┌─────────────────────────────────────┐
│         Frontend (React)             │
│  • Chatbox Component                │
│  • Agent Service                    │
└──────┬──────────────────┬───────────┘
       │                  │
       v                  v
┌──────────────┐   ┌──────────────┐
│   OpenAI     │   │    Claude    │
│   (GPT-4)    │   │ (Bedrock)    │
│              │   │              │
│ • Understand │   │ • Analysis   │
│ • Extract    │   │ • Metrics    │
│   Intent     │   │ • Why/Why    │
│ • Refine     │   │   Not        │
│   Query      │   │              │
└──────┬───────┘   └──────┬───────┘
       │                  │
       │                  v
       │           ┌──────────────┐
       │           │ MCP Server   │
       │           │ (Docker)     │
       │           │              │
       │           │ • ML Model   │
       │           │ • Metrics    │
       │           │ • Database   │
       │           └──────────────┘
       │                  │
       v                  v
┌─────────────────────────────────────┐
│      Unified Response                │
│  • Analysis Text                    │
│  • Numeric Metrics                  │
│  • Recommendations                  │
│  • WHY Explanations                 │
└─────────────────────────────────────┘
```

## Agent Responsibilities

### Agent 1: OpenAI (Understanding)

**Purpose**: Human conversation and intent extraction

**Responsibilities**:
- Parse user's natural language input
- Identify intent (analysis, comparison, recommendation, question)
- Extract key entities (zone name, metrics, comparisons)
- Refine vague queries into specific questions
- Ask clarifying questions if needed
- Maintain conversation context

**Example Input**: "Why should I open a branch in Sector 1?"

**Example Output**:
```json
{
  "intent": "analysis",
  "refinedQuery": "Analyze Sector 1 for branch profitability including foot traffic, competition, demographics",
  "summary": "User wants profitability analysis for Sector 1",
  "needsClarification": false
}
```

### Agent 2: Claude (Analysis)

**Purpose**: Data-driven analysis with ML model access

**Responsibilities**:
- Execute detailed analysis using MCP tools
- Query ML prediction model for suitability scores
- Calculate numeric metrics (profit, ROI, market share)
- Explain **WHY** location is profitable/not profitable
- Compare with competition data
- Generate actionable recommendations
- Provide data for charts/visualizations

**MCP Tools Available**:
- `query_ml_predictions` - Get ML model predictions
- `get_zone_metrics` - Get zone demographics and statistics
- `calculate_profitability` - Calculate expected profits
- `get_competition_analysis` - Analyze competitor presence

**Example Input**: "Analyze Sector 1 for branch profitability"

**Example Output**:
```json
{
  "response": "Sector 1 shows HIGH suitability (0.87/1.0) for a new branch...",
  "metrics": {
    "suitability_index": 0.87,
    "expected_annual_profit": 67500,
    "market_share_potential": 0.31,
    "competition_density": "medium",
    "foot_traffic_score": 0.82
  },
  "recommendations": [
    "Open full-service branch near Piata Romana",
    "Focus on business banking (office area)",
    "Weekend hours recommended (residential nearby)"
  ],
  "reasoning": "WHY Profitable: High foot traffic (0.82), affluent demographics (avg income €45k), moderate competition (3 competitors vs 12 in Sector 3), growing residential development (+15% since 2020)"
}
```

## Implementation Details

### Frontend (React)

**File**: `frontend/src/components/Chatbox.js`
- User interface for chat
- Message history display
- Metrics visualization
- Recommendations display

**File**: `frontend/src/services/agentService.js`
- Orchestrates API calls
- Manages conversation history
- Combines agent responses

### Backend (Node.js/Express)

**File**: `backend/server.js`
- Handles OpenAI API calls
- Handles AWS Bedrock calls
- Calls MCP server for data
- Combines responses

**Endpoints**:
- `POST /api/openai/understand` - Intent extraction
- `POST /api/bedrock/analyze` - Detailed analysis

### MCP Server (Python/FastAPI)

**Already deployed in Docker**
- Serves ML model predictions
- Provides zone metrics
- Calculates profitability
- Queries competition data

## Example Conversation Flow

**User**: "Is Berceni a good location for a new branch?"

1. **Frontend** sends to backend
2. **OpenAI** processes:
   ```json
   {
     "intent": "recommendation",
     "refinedQuery": "Evaluate Berceni neighborhood for new branch suitability",
     "summary": "User asking for branch recommendation in Berceni"
   }
   ```
3. **Claude** analyzes with MCP:
   ```json
   {
     "response": "Berceni shows MODERATE suitability (0.62/1.0)...",
     "metrics": {
       "suitability_index": 0.62,
       "expected_profit": 32000,
       "competition": 5
     },
     "reasoning": "WHY Moderate: Lower-income area (avg €28k), high competition (5 branches), BUT growing population (+8% in 3 years) and new metro station opening 2025"
   }
   ```
4. **Frontend** displays formatted response with metrics

## Configuration

### Required Environment Variables

**Backend** (`.env`):
```env
OPENAI_API_KEY=sk-...
AWS_REGION=us-west-2
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
MCP_SERVER_URL=http://localhost:8000
```

**Frontend** (`.env`):
```env
REACT_APP_BACKEND_URL=http://localhost:3001
```

## Running the System

1. **Start MCP Server**:
   ```bash
   docker run -p 8000:8000 raiffeisen-mcp
   ```

2. **Start Backend**:
   ```bash
   cd backend
   npm run dev
   ```

3. **Start Frontend**:
   ```bash
   cd frontend
   npm start
   ```

4. **Use the Chat**:
   - Visit http://localhost:3000
   - Click on a zone or type a question
   - Get AI-powered analysis with metrics

## Benefits of This Architecture

✅ **Natural Conversation**: OpenAI handles complex user queries
✅ **Data-Driven Analysis**: Claude accesses real ML predictions
✅ **Explainable**: Always provides WHY with specific factors
✅ **Metrics-Rich**: Numeric values for every recommendation
✅ **Context-Aware**: Remembers conversation history
✅ **Scalable**: Easy to add more MCP tools or agents
