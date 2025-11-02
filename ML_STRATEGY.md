# ML Model Strategy for Raiffeisen Branch/ATM Placement

## 🎯 PROBLEM DEFINITION

**Goal:** Predict optimal action for each zone: `Skip`, `ATM`, or `Branch`

**Why this matters:**
- **Skip:** Zone doesn't justify investment (low growth, saturated, low density)
- **ATM:** Quick service sufficient (medium traffic, existing branch nearby)
- **Branch:** Full service needed (high growth, underserved, high density/income)

---

## 📊 FEATURES (What we have per zone)

### **1. Growth & Opportunity (3 features)**
- `growth_score` (0-1): Potential for expansion
- `area_km2`: Zone size
- `density_points`: Data coverage quality

### **2. Demand Indicators (4 features)**
- `avg_density`: Population density (people/km²)
- `max_density`: Peak density in zone
- `avg_foot_traffic`: Average pedestrian activity (0-1)
- `max_foot_traffic`: Peak foot traffic

### **3. Current Supply - Raiffeisen (2 features)**
- `raiffeisen_atm_count`: Existing ATMs
- `raiffeisen_branch_count`: Existing branches

### **4. Competition (2 features)**
- `competitor_count`: Total competitor locations
- `competitor_brands`: Number of different banks

### **5. Derived Features (4 features)**
- `raiffeisen_density` = (atm + branch) / area_km2
- `competitor_density` = competitor_count / area_km2
- `market_share` = raiffeisen / (raiffeisen + competitors)
- `saturation_index` = (raiffeisen + competitors) / (density * area)

**Total: ~15 engineered features**

---

## 🏷️ TARGET VARIABLE (What we're predicting)

### **Option 1: Supervised Learning (NEED LABELS)**
**Problem:** We don't have ground truth labels for "where should we place ATM/Branch"

**Solutions:**
1. **Use existing presence as proxy:**
   - Zones with branches → labeled `Branch`
   - Zones with only ATMs → labeled `ATM`
   - Zones with nothing → labeled `Skip`
   
   ⚠️ **Issue:** This assumes current placement is optimal (may not be true)

2. **Manual labeling by business experts:**
   - Ask Raiffeisen analysts to label 20-30 zones
   - Use domain knowledge: "Titan should have a branch, Chitila can skip"

### **Option 2: Unsupervised + Rule-Based (RECOMMENDED)**
Create a **Suitability Index (SI)** using weighted features:

```python
SI = (
    0.25 * growth_score +
    0.20 * normalized_density +
    0.15 * normalized_foot_traffic +
    0.15 * (1 - market_share) +  # Higher if underserved
    0.10 * (1 - saturation_index) +  # Higher if not saturated
    0.10 * normalized_area +
    0.05 * (competitor_brands > 0)  # Market validation
)
```

Then apply **threshold-based rules:**
- `SI >= 0.7` → **Branch** (high potential, worth full service)
- `0.4 <= SI < 0.7` → **ATM** (medium potential, quick service)
- `SI < 0.4` → **Skip** (low potential or saturated)

---

## 🤖 ML MODELS TO TRAIN

### **Model 1: Suitability Index Regressor** (Primary)
- **Type:** Regression (RandomForest or LightGBM)
- **Input:** 15 features
- **Output:** Continuous score 0-1 (suitability)
- **Use:** Rank zones, identify top opportunities

**Training approach:**
```python
# Use engineered SI as target (weak supervision)
# Then fine-tune with business feedback
X = features (15 columns)
y = suitability_index (computed from formula above)

model = LGBMRegressor(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.05,
    feature_fraction=0.8
)
```

### **Model 2: Action Classifier** (Secondary)
- **Type:** Multi-class classification
- **Input:** 15 features + SI score
- **Output:** {Skip, ATM, Branch}
- **Use:** Direct recommendations

**Training approach:**
```python
# Convert SI to class labels
y_class = np.select(
    [SI >= 0.7, SI >= 0.4, SI < 0.4],
    ['Branch', 'ATM', 'Skip']
)

model = RandomForestClassifier(
    n_estimators=200,
    max_depth=8,
    class_weight='balanced'  # Handle imbalance
)
```

### **Model 3: Expected ROI Predictor** (Optional)
- **Type:** Regression
- **Input:** Zone features + proposed action
- **Output:** Expected revenue/profit
- **Challenge:** Need historical revenue data (we don't have this yet)

---

## 📈 EVALUATION METRICS

### **For Regressor (SI):**
1. **RMSE** (Root Mean Squared Error): How close predictions are
2. **R²** (Coefficient of determination): Variance explained
3. **MAE** (Mean Absolute Error): Average error magnitude

### **For Classifier (Skip/ATM/Branch):**
1. **Accuracy**: Overall correct predictions
2. **Precision per class**: When we predict "Branch", how often correct?
3. **Recall per class**: Of all true "Branch" zones, how many did we find?
4. **F1-score**: Harmonic mean of precision/recall
5. **Confusion Matrix**: Where are we making mistakes?

### **Business Metrics:**
1. **Top-K Precision**: Of top 10 recommended zones, how many are actually good?
2. **Coverage**: Do we recommend at least one location in each district?
3. **Cost-Benefit**: Total investment vs expected return

---

## 🔧 FEATURE IMPORTANCE & INTERPRETABILITY

**Why this matters:** Business needs to trust the model

**Techniques:**
1. **SHAP values** (SHapley Additive exPlanations):
   ```python
   import shap
   explainer = shap.TreeExplainer(model)
   shap_values = explainer.shap_values(X)
   # Shows: "This zone recommended because high growth (0.9) + low competition (0.2)"
   ```

2. **Feature importance from model:**
   ```python
   importance = model.feature_importances_
   # Shows: growth_score (35%), density (25%), competitors (20%), etc.
   ```

3. **Per-prediction breakdown:**
   For each zone, show:
   - SI = 0.78 (Branch recommended)
   - Contributions:
     - Growth: +0.25 (high)
     - Density: +0.18 (medium)
     - Competitors: +0.15 (low competition)
     - Foot traffic: +0.12
     - Market share: +0.08 (underserved)

---

## 🎯 RECOMMENDED APPROACH (Step-by-Step)

### **Phase 1: Foundation (Q4 2025 - Completed ✅)**
1. ✅ Compute all features from database
2. ✅ Create Suitability Index using weighted formula
3. ✅ Train LightGBM regressor on SI
4. ✅ Generate top-10 recommendations
5. ✅ Visualize on map
6. ✅ Interactive map with 5 layers (zones, density, traffic, Raiffeisen, competition)
7. ✅ Competition data integration (BRD, BT, BCR, ING - 642 locations)

### **Phase 2: Intelligence Enhancement (Q1 2026)**
1. Enhance classification model with updated data
2. Implement A/B testing framework for recommendations
3. Add temporal analysis (time-series forecasting)
4. Integrate real-time foot traffic APIs
5. Refine competitor impact scoring

### **Phase 3: Production Optimization (Q2 2026)**
1. Collect business expert feedback on 30-50 zones
2. Fine-tune models with validated business outcomes
3. Implement cross-validation and model monitoring
4. Deploy to production with CI/CD pipeline
5. Add automated retraining workflows

---

## 📦 OUTPUT FORMAT

**For MCP Server `/predict` endpoint:**
```json
{
  "zone_id": 12,
  "zone_name": "Titan",
  "suitability_index": 0.78,
  "recommendation": "Branch",
  "confidence": 0.85,
  "feature_contributions": {
    "growth_score": 0.25,
    "avg_density": 0.18,
    "low_competition": 0.15,
    "foot_traffic": 0.12,
    "underserved": 0.08
  },
  "metrics": {
    "growth_score": 0.98,
    "avg_density": 12500,
    "raiffeisen_count": 2,
    "competitor_count": 5
  }
}
```

---

## 🚀 NEXT STEPS

**Should I create:**
1. **Feature engineering script** (compute all 15 features from DB)
2. **Baseline SI calculator** (weighted formula)
3. **LightGBM trainer** (train regressor)
4. **Model evaluation** (metrics + visualizations)
5. **All of the above** (complete ML pipeline)

**Which do you want first?**
