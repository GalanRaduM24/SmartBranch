# 🏦 Raiffeisen Branch Placement Decision Support System

AI-powered decision support system for optimal bank branch and ATM placement in Bucharest using machine learning and geospatial analysis.

## 🎯 Overview

This system combines:
- **Machine Learning** (LightGBM + RandomForest) for suitability predictions
- **Geospatial Analysis** (PostGIS + H3 hexagons) for density mapping
- **AI Intelligence** (AWS Bedrock Claude) for natural language insights
- **Interactive Visualization** (React + OpenLayers) for data exploration

## 📊 Tech Stack

### Frontend
- **React 19.2.0** - UI framework
- **OpenLayers 10.6.1** - Interactive maps
- **TailwindCSS 3.4.18** - Styling
- **Chart.js 4.5.1** - Data visualization
- **H3-js 4.3.0** - Hexagonal spatial indexing

### Backend
- **Node.js + Express 4.21.2** - API server
- **AWS Bedrock** - Claude Sonnet 4 AI
- **Python MCP Server** - Model Context Protocol tools

### Database
- **Supabase PostgreSQL** - Managed database
- **PostGIS** - Spatial queries

### ML Pipeline
- **LightGBM** - Suitability Index regression
- **RandomForest** - Action classification
- **SHAP** - Feature importance

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- AWS Account (for Bedrock)
- Supabase Account

### 1. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

**Python (ML + MCP):**
```bash
pip install -r requirements.txt
```

### 2. Configure Environment

Create `.env` files based on `.env.example`:

**Root `.env`:**
```env
SUPABASE_DB_HOST=your-supabase-host
SUPABASE_DB_PORT=5432
SUPABASE_DB_NAME=postgres
SUPABASE_DB_USER=your-user
SUPABASE_DB_PASSWORD=your-password
```

**Backend `.env`:**
```env
AWS_REGION=us-west-2
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
SUPABASE_DB_HOST=your-supabase-host
...
```

### 3. Load Data

```bash
# Load data into Supabase
cd database
python simple_etl.py
```

### 4. Train ML Models

```bash
cd ml
python feature_engineering.py
python compute_suitability_index.py
python train_regressor.py
python train_classifier.py
```

### 5. Run the Application

**Terminal 1 - Frontend:**
```bash
cd frontend
npm start
# Opens http://localhost:3000
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:3001
```

**Terminal 3 - MCP Server (Optional):**
```bash
cd mcp_server
python server.py
# Runs on http://localhost:8000
```

## 📂 Project Structure

```
Raiffeisen_final/
├── frontend/              # React application
│   ├── src/
│   │   ├── components/    # MapView, Chatbox, etc.
│   │   └── services/      # API integration
│   └── public/
│       └── datasets/      # Static JSON files for map
│
├── backend/               # Node.js API server
│   ├── server.js          # Main server + Claude integration
│   ├── geoUtils.js        # Coordinate utilities
│   └── zoneCoordinates.js # Zone boundary data
│
├── database/              # Database setup
│   ├── simple_schema.sql  # PostgreSQL schema
│   └── simple_etl.py      # Data loading script
│
├── ml/                    # Machine Learning pipeline
│   ├── data/              # Generated features
│   ├── models/            # Trained .pkl models
│   ├── feature_engineering.py
│   ├── compute_suitability_index.py
│   ├── train_regressor.py
│   └── train_classifier.py
│
├── mcp_server/            # Model Context Protocol server
│   └── server.py          # 8 tools for Claude
│
├── datasets/              # Raw data
│   ├── competition/       # Competition bank data
│   ├── raiffeisen/        # Raiffeisen locations
│   ├── neighborghoods/    # Zone boundaries
│   ├── density/           # Population density
│   └── foot_traffic/      # Pedestrian activity
│
└── archive/               # Old/deprecated files
```

## 🗺️ Features

### Interactive Map Layers
1. **Zones** - 59 Bucharest neighborhoods color-coded by growth potential
2. **Population Density** - H3 hexagon heatmap (10-color gradient)
3. **Foot Traffic** - Pedestrian activity heatmap
4. **Raiffeisen Locations** - 356 branches + ATMs with logos
5. **Competition** - 642 competitor locations (BT, BCR, ING, BRD) with logos

### AI Chat Interface
- Natural language queries about branch placement
- Powered by AWS Bedrock Claude Sonnet 4
- Access to 8 MCP tools for data analysis
- Provides suitability scores, recommendations, and insights

### ML Predictions
- **Suitability Index** (0-1 scale) for each zone
- **Action Recommendations** (Skip / ATM / Branch)
- **Feature Importance** via SHAP
- **Top Opportunities** ranked by potential

## 📊 Data Statistics

- **59 zones** in Bucharest
- **356 Raiffeisen locations** (48 branches + 309 ATMs)
- **642 competitor locations** (313 branches + 329 ATMs)
- **266 density points** (population data)
- **266 traffic points** (pedestrian activity)
- **23 features per zone** for ML models

## 🤖 ML Model Performance

**Suitability Index Regressor (LightGBM):**
- R² Score: 0.31
- RMSE: 0.08
- Top Features: avg_density (35%), area_km2 (25%), growth_score (20%)

**Action Classifier (RandomForest):**
- Test Accuracy: 83.3%
- Overall Accuracy: 96.6%
- Classes: Skip (22%), ATM (78%), Branch (0%)

## 📚 Documentation

- [`QUICKSTART.md`](QUICKSTART.md) - Getting started guide
- [`PROJECT_SUMMARY.md`](PROJECT_SUMMARY.md) - Detailed project overview
- [`ML_STRATEGY.md`](ML_STRATEGY.md) - ML approach and rationale
- [`DEPLOYMENT.md`](DEPLOYMENT.md) - AWS deployment guide

## 🐳 Docker Deployment

```bash
# Build image
docker build -t raiffeisen-mcp .

# Run locally
docker-compose up

# Deploy to AWS ECS
# See DEPLOYMENT.md for full instructions
```

## 🔧 Development

### Adding New Features
1. Data updates → `datasets/` folder
2. Re-run ETL → `python database/simple_etl.py`
3. Re-train models → `python ml/train_*.py`
4. Frontend uses static files from `frontend/public/datasets/`

### Testing
- Test scripts available in `archive/test_scripts/`
- MCP tools testable via `test_mcp_server.py`

## 📝 License

Proprietary - Raiffeisen Bank Internal Project

## 👥 Contributors

Built for Raiffeisen Bank branch optimization initiative.

---

**Last Updated:** November 2, 2025
