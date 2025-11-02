# Multi-Agent Backend Setup

This backend orchestrates OpenAI and AWS Bedrock Claude for intelligent branch analysis.

## Architecture

```
User Input → OpenAI (Understanding) → Claude (Analysis + MCP) → Response
                ↓                              ↓
         Extract Intent              Query ML Model via MCP
         Refine Query                Get Zone Metrics
         Clarify if needed           Calculate Profitability
```

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
- `OPENAI_API_KEY`: Your OpenAI API key
- `AWS_ACCESS_KEY_ID`: Your AWS access key
- `AWS_SECRET_ACCESS_KEY`: Your AWS secret key
- `MCP_SERVER_URL`: URL of your MCP server (default: http://localhost:8000)

### 3. Run the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:3001`

## Frontend Configuration

Add to `frontend/.env`:
```
REACT_APP_BACKEND_URL=http://localhost:3001
```

## API Endpoints

### POST /api/openai/understand
Processes user input with OpenAI to understand intent.

Request:
```json
{
  "message": "Why is this zone profitable?",
  "context": {
    "selectedZone": "Sector 1",
    "conversationHistory": []
  }
}
```

Response:
```json
{
  "intent": "analysis",
  "refinedQuery": "Analyze profitability factors for Sector 1",
  "summary": "User wants to understand profitability drivers",
  "needsClarification": false
}
```

### POST /api/bedrock/analyze
Calls Claude with MCP tools for detailed analysis.

Request:
```json
{
  "query": "Analyze profitability factors for Sector 1",
  "intent": "analysis",
  "context": { "selectedZone": "Sector 1" },
  "mcpTools": ["query_ml_predictions", "get_zone_metrics"]
}
```

Response:
```json
{
  "response": "Detailed analysis text...",
  "metrics": {
    "suitability_index": 0.85,
    "expected_profit": 45000,
    "market_share": 0.23
  },
  "recommendations": ["Open a branch here", "Focus on digital services"],
  "reasoning": "High foot traffic and low competition..."
}
```

## MCP Server Integration

The backend connects to your MCP server (Docker container) to access:
- ML prediction model
- Zone metrics database
- Competition analysis
- Profitability calculations

Make sure your MCP server is running before starting this backend.

## Testing

Test OpenAI endpoint:
```bash
curl -X POST http://localhost:3001/api/openai/understand \
  -H "Content-Type: application/json" \
  -d '{"message":"Is Sector 1 good for a branch?","context":{}}'
```

Test Claude endpoint:
```bash
curl -X POST http://localhost:3001/api/bedrock/analyze \
  -H "Content-Type: application/json" \
  -d '{"query":"Analyze Sector 1","intent":"analysis","context":{},"mcpTools":[]}'
```
