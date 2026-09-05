# SmartBranch: Bank Branch & ATM Placement Decision Support System

[![React](https://img.shields.io/badge/Frontend-React%2019%20%7C%20OpenLayers-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Machine Learning](https://img.shields.io/badge/ML-LightGBM%20%7C%20RandomForest-FF6F00?logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Geospatial](https://img.shields.io/badge/Spatial-PostGIS%20%7C%20Uber%20H3-blue.svg)]()
[![AI](https://img.shields.io/badge/LLM-AWS%20Bedrock%20Claude-black?logo=amazon-aws&logoColor=white)](https://aws.amazon.com/bedrock/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An intelligent, geospatial decision support platform for optimizing bank branch and ATM network placement across urban sectors. Combining machine learning suitability models, hexagonal spatial indexing (Uber H3), PostGIS spatial queries, and Claude AI via the Model Context Protocol (MCP), SmartBranch guides strategic retail expansion.

---

## Architecture Overview

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                             Client Interface                             │
│  • React 19 + OpenLayers: Interactive multi-layer choropleth map        │
│  • H3 Hexagonal Density & Pedestrian Foot Traffic Heatmaps               │
│  • AI Advisory Console: Natural language site evaluation queries         │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      Node.js Express Backend & Routing                   │
│  • Geospatial boundary matching & zone metric aggregation                │
│  • AWS Bedrock Claude Sonnet integration                                 │
└──────────────────┬────────────────────────────────────┬──────────────────┘
                   │ queries                            │ executes tools
                   ▼                                    ▼
┌──────────────────────────────────────┐   ┌───────────────────────────────┐
│     PostGIS & Supabase Database      │   │    Python MCP Tool Server     │
│  • 59 Bucharest Sector Zones         │   │  • 8 specialized analytics    │
│  • 356 Bank & 642 Competitor Points  │   │    data discovery tools       │
└──────────────────────────────────────┘   └──────────────┬────────────────┘
                                                          │
                                                          ▼
                                           ┌───────────────────────────────┐
                                           │     Machine Learning Core     │
                                           │  • LightGBM Suitability Index │
                                           │  • RandomForest Action Engine │
                                           │  • SHAP Interpretability      │
                                           └───────────────────────────────┘
```

---

## Key Capabilities

| Domain | Technology | Capabilities |
|:---|:---|:---|
| **Geospatial Intelligence** | OpenLayers, Uber H3 | Renders 59 administrative zones, H3 hexagonal population heatmaps, pedestrian foot traffic, and competitor locations (BT, BCR, ING, BRD). |
| **Predictive ML** | LightGBM, Random Forest | Evaluates 23 urban indicators per zone to generate 0–1 Suitability Scores and expansion recommendations (Skip / ATM / Branch). |
| **Agentic AI Assistant** | AWS Bedrock (Claude Sonnet), MCP | 8 dedicated Model Context Protocol tools answering complex spatial queries with feature importance breakdowns. |
| **Cloud Infrastructure** | Docker, AWS ECS, Supabase | Containerized microservices ready for cloud cluster deployments. |

---

## Project Structure

```text
├── frontend/              # React 19 web application & OpenLayers canvas
├── backend/               # Node.js API server & AWS Bedrock gateway
├── database/              # Schema definitions and ETL ingestion pipelines
├── ml/                    # Feature engineering, LightGBM, and Random Forest models
├── mcp_server/            # Python Model Context Protocol server exposing analytics tools
├── datasets/              # Spatial shapefiles, density rasters, and bank POI registries
├── Dockerfile             # Multi-stage container definition
├── docker-compose.yml     # Local orchestration stack
└── requirements.txt       # Python ML and MCP server dependencies
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- AWS Credentials (for Bedrock integration)
- Supabase / PostgreSQL with PostGIS

### 1. Installation

```bash
# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install

# Python ML & MCP tools
cd .. && pip install -r requirements.txt
```

### 2. Launch Local Environment

```bash
# Terminal 1: Frontend
cd frontend && npm start

# Terminal 2: Backend API
cd backend && npm run dev

# Terminal 3: MCP Analytics Server
cd mcp_server && python server.py
```

---

## Detailed Documentation

- [`QUICKSTART.md`](QUICKSTART.md) — Step-by-step onboarding
- [`PROJECT_SUMMARY.md`](PROJECT_SUMMARY.md) — Comprehensive technical architecture
- [`ML_STRATEGY.md`](ML_STRATEGY.md) — Feature engineering and model metrics
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — AWS ECS production guide
