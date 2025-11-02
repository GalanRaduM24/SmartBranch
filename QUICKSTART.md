# Quick Start Guide - Multi-Agent System

## Prerequisites
- Node.js installed
- Docker running (for MCP server)
- OpenAI API key
- AWS credentials

## Setup (5 minutes)

### 1. Run Setup Script
```powershell
.\setup-agents.ps1
```

### 2. Add API Keys

Edit `backend\.env`:
```env
OPENAI_API_KEY=sk-proj-your-key-here
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
```

### 3. Start Services

**Terminal 1** - MCP Server:
```powershell
docker run -p 8000:8000 raiffeisen-mcp:latest
```

**Terminal 2** - Backend:
```powershell
cd backend
npm run dev
```

**Terminal 3** - Frontend:
```powershell
cd frontend
npm start
```

## Usage

1. Open http://localhost:3000
2. Click on a zone on the map OR type directly
3. Ask questions like:
   - "Why is this zone profitable?"
   - "Compare Sector 1 vs Sector 3"
   - "Where should I open my next branch?"
   - "What's the ROI for Berceni?"

## Example Questions

### Profitability Analysis
"Is Floreasca a good location for a branch?"
→ Gets ML prediction + explains WHY with specific metrics

### Comparison
"Compare foot traffic in Sector 1 vs Sector 6"
→ Shows numeric comparison with recommendations

### Strategy
"I want to expand into residential areas, where should I focus?"
→ Analyzes all zones, ranks by residential suitability

### Metrics
"What's the expected profit in Pipera?"
→ Returns calculated profit with breakdown

## Troubleshooting

**"Backend not responding"**
- Check backend/.env has correct API keys
- Ensure backend server is running on port 3001

**"MCP tools failing"**
- Verify Docker container is running: `docker ps`
- Check MCP server is accessible: `curl http://localhost:8000`

**"No metrics in response"**
- MCP server may not be connected
- Check backend logs for MCP errors

## Architecture Summary

```
You ask → OpenAI understands → Claude analyzes with ML model → You get metrics + WHY
```

**OpenAI**: Natural conversation, intent extraction
**Claude**: Data analysis, ML predictions, numeric metrics
**MCP Server**: ML model, zone data, calculations

See `MULTI_AGENT_ARCHITECTURE.md` for full details.
