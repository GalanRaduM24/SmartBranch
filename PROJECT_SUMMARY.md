# Raiffeisen Decision Support System - Summary

## 🎯 **What We Built**

A complete ML-powered decision support system for Raiffeisen Bank branch placement in Bucharest.

---

## 📂 **Project Structure**

```
Raiffeisen_final/
├── database/              # ETL pipeline & database schema
│   ├── simple_schema.sql       # PostgreSQL schema (5 tables)
│   ├── simple_etl.py           # Data loading scripts
│   └── analyze_for_ml.py       # Data analysis
│
├── ml/                   # Machine Learning pipeline
│   ├── data/
│   │   ├── features.csv              # 59 zones × 23 features
│   │   └── features_with_si.csv      # Features + Suitability Index
│   ├── models/
│   │   ├── si_regressor.pkl          # LightGBM model
│   │   ├── action_classifier.pkl     # RandomForest model
│   │   ├── shap_explainer.pkl        # SHAP explainer
│   │   └── feature_importance.json   # Feature rankings
│   ├── feature_engineering.py   # Extract features from DB
│   ├── compute_suitability_index.py  # Calculate SI scores
│   ├── train_regressor.py       # Train LightGBM
│   └── train_classifier.py      # Train RandomForest
│
├── mcp_server/           # Model Context Protocol Server
│   ├── server.py              # MCP server with 8 tools
│   └── main.py                # Old FastAPI version (deprecated)
│
├── datasets/             # Raw data files
├── Dockerfile            # Docker containerization
├── docker-compose.yml    # Local Docker testing
├── requirements.txt      # Python dependencies
└── DEPLOYMENT.md         # AWS deployment guide
```

---

## ✅ **Completed Components**

### **1. Database (Supabase PostgreSQL)**
- ✅ 5 tables: `zones`, `branches`, `competitors`, `foot_traffic`, `density`
- ✅ PostGIS spatial relationships
- ✅ Data loaded: 59 zones, 356 branches, 321 competitors, 266 foot traffic points, 266 density points

### **2. ML Pipeline**
- ✅ Feature engineering: 16 raw features + 7 derived features
- ✅ Suitability Index calculator (weighted formula)
- ✅ LightGBM regressor (R² = 0.31, RMSE = 0.08)
- ✅ RandomForest classifier (83% test accuracy)
- ✅ SHAP feature importance analysis

### **3. MCP Server**
- ✅ 8 tools for Bedrock agents:
  1. `get_zone_details` - Comprehensive zone data
  2. `predict_suitability` - SI predictions
  3. `get_competitor_analysis` - Competitor breakdown
  4. `find_optimal_locations` - Ranked recommendations
  5. `get_market_overview` - Market summary
  6. `compare_zones` - Side-by-side comparison
  7. `identify_underserved_zones` - High-potential targets
  8. `query_database` - Custom SQL queries

### **4. Docker Deployment**
- ✅ Dockerfile (includes models in container)
- ✅ docker-compose.yml (for local testing)
- ✅ .dockerignore
- ✅ requirements.txt

---

## 🚀 **Next Steps: Deployment**

### **Deploy to AWS ECS/Fargate:**

```bash
# 1. Build Docker image
docker build -t raiffeisen-mcp .

# 2. Test locally
docker-compose up

# 3. Push to AWS ECR
aws ecr create-repository --repository-name raiffeisen-mcp
aws ecr get-login-password | docker login ...
docker tag raiffeisen-mcp:latest <your-ecr-url>:latest
docker push <your-ecr-url>:latest

# 4. Deploy to ECS (see DEPLOYMENT.md for full steps)
aws ecs create-cluster --cluster-name raiffeisen-cluster
aws ecs register-task-definition --cli-input-json file://ecs-task.json
aws ecs create-service ...
```

---

## 🤖 **Bedrock Agents Integration**

### **Agent 1: Branch Insights Analyst**
**Purpose:** Analyzes branch data, market trends, competitor positioning

**Available Tools:**
- `get_zone_details("Carol")` → Returns metrics, predictions, competitors
- `get_competitor_analysis("Carol")` → Market share breakdown
- `compare_zones(["Carol", "Titan"])` → Side-by-side comparison
- `get_market_overview()` → Overall statistics

**Example Conversation:**
```
User: "Show me competitor analysis for Carol zone"
Agent 1: [Calls get_zone_details("Carol")]
         [Calls get_competitor_analysis("Carol")]
         [Uses Claude to generate insights]
Agent 1: "Carol zone has 1 competitor (BT), giving Raiffeisen 
         50% market share. High growth potential (0.83) with
         strong density (12,422). Recommended: ATM placement."
```

### **Agent 2: Location Optimizer**
**Purpose:** Recommends optimal locations for new branches/ATMs

**Available Tools:**
- `predict_suitability(zone_names=[])` → SI scores for all zones
- `find_optimal_locations(budget=5, min_suitability=0.5)` → Top 5 recommendations
- `identify_underserved_zones(min_growth=0.4)` → High-potential targets
- `query_database("SELECT ...")` → Custom analysis

**Example Conversation:**
```
User: "Where should we open 3 new ATMs?"
Agent 2: [Calls find_optimal_locations(budget=3, min_suitability=0.5)]
         [Uses Claude to analyze results]
Agent 2: "Top 3 recommendations:
         1. Carol (SI: 0.69) - High growth, underserved
         2. Traian (SI: 0.65) - Strong density, no presence
         3. Cartierul Evreiesc (SI: 0.60) - Proven market"
```

---

## 📊 **ML Model Details**

### **Suitability Index Formula:**
```
SI = 0.25 × growth_score
   + 0.20 × avg_density_norm
   + 0.15 × avg_foot_traffic_norm
   + 0.15 × (1 - market_share)
   + 0.10 × (1 - saturation_index_norm)
   + 0.10 × area_km2_norm
   + 0.05 × competitor_validation
```

### **Model Performance:**
- **LightGBM Regressor:**
  - Test R²: 0.31
  - CV RMSE: 0.044
  - Top features: `avg_density`, `area_km2`, `growth_score`

- **RandomForest Classifier:**
  - Test Accuracy: 83.3%
  - Overall Accuracy: 96.6%
  - Classes: Skip (13 zones), ATM (46 zones), Branch (0 zones)

### **Top 5 Opportunities:**
1. **Carol** - SI: 0.691, ATM recommended
2. **Traian** - SI: 0.652, ATM recommended
3. **Cartierul Evreiesc** - SI: 0.605, ATM recommended
4. **Cotroceni** - SI: 0.599, ATM recommended
5. **Izvor** - SI: 0.592, ATM recommended

---

## 🔧 **Technical Stack**

- **Database:** Supabase PostgreSQL + PostGIS
- **ML:** LightGBM, scikit-learn, SHAP
- **Server:** Python MCP (Model Context Protocol)
- **Deployment:** Docker → AWS ECS/Fargate
- **AI:** AWS Bedrock (Claude 3.5 Sonnet)
- **Frontend:** (To be built - will connect to agents)

---

## 📝 **Environment Variables (for Docker)**

```env
# Supabase (Session Pooler)
SUPABASE_DB_HOST=aws-0-eu-west-1.pooler.supabase.com
SUPABASE_DB_PORT=5432
SUPABASE_DB_NAME=postgres
SUPABASE_DB_USER=postgres.ljetrhxwcklhwivtmwmu
SUPABASE_DB_PASSWORD=Raiffeisen

# AWS Bedrock
AWS_ACCESS_KEY_ID=<your-key>
AWS_SECRET_ACCESS_KEY=<your-secret>
AWS_REGION=us-west-2
```

---

## 🎯 **What's Ready for Production**

✅ **Data Pipeline** - ETL fully automated  
✅ **ML Models** - Trained and tested  
✅ **MCP Server** - 8 tools ready for agents  
✅ **Docker** - Containerization complete  
✅ **Deployment Guide** - AWS ECS instructions  

❓ **Still Needed:**
- Frontend chat interface for talking to agents
- Bedrock Agent configuration (connect agents to MCP server)
- Graph/visualization generation (for Claude to create charts)
- Production monitoring/logging

---

## 🚦 **Quick Start (Local Testing)**

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run ETL (if database is empty)
python database/simple_etl.py

# 3. Extract features
python ml/feature_engineering.py

# 4. Compute SI
python ml/compute_suitability_index.py

# 5. Train models
python ml/train_regressor.py
python ml/train_classifier.py

# 6. Test MCP server
python test_mcp_server.py
```

---

## ⚡ **MCP Server URL (After Deployment)**

Once deployed to AWS, you'll get a URL like:
```
http://raiffeisen-mcp-lb-xxx.us-west-2.elb.amazonaws.com:8000
```

This URL is used by Bedrock Agents to call the MCP tools.

---

**Ready for AWS deployment! 🚀**
