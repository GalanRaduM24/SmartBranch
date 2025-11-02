"""
LightGBM Regressor: Predict Suitability Index from features
"""
import pandas as pd
import numpy as np
from pathlib import Path
import pickle
import json

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import lightgbm as lgb
import shap

# Feature columns to use for training
FEATURE_COLS = [
    'growth_score',
    'area_km2',
    'raiffeisen_atm_count',
    'raiffeisen_branch_count',
    'raiffeisen_total',
    'competitor_count',
    'competitor_brands',
    'avg_density',
    'max_density',
    'avg_foot_traffic',
    'max_foot_traffic',
    'raiffeisen_density',
    'competitor_density',
    'market_share',
    'saturation_index',
    'competition_intensity'
]

def train_si_regressor(df):
    """Train LightGBM regressor to predict Suitability Index"""
    print("=" * 80)
    print("🤖 TRAINING SUITABILITY INDEX REGRESSOR (LightGBM)")
    print("=" * 80)
    
    # Prepare data
    print("\n1️⃣  Preparing training data...")
    X = df[FEATURE_COLS].fillna(0)
    y = df['suitability_index']
    
    print(f"   Features: {X.shape[1]}")
    print(f"   Samples: {X.shape[0]}")
    print(f"   Target range: [{y.min():.3f}, {y.max():.3f}]")
    
    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"   Train: {len(X_train)}, Test: {len(X_test)}")
    
    # Train LightGBM
    print("\n2️⃣  Training LightGBM...")
    model = lgb.LGBMRegressor(
        n_estimators=100,
        learning_rate=0.05,
        max_depth=5,
        num_leaves=31,
        min_child_samples=3,
        random_state=42,
        verbose=-1
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    print("\n3️⃣  Evaluating performance...")
    y_pred_train = model.predict(X_train)
    y_pred_test = model.predict(X_test)
    
    print("\n   Training Set:")
    print(f"      RMSE: {np.sqrt(mean_squared_error(y_train, y_pred_train)):.4f}")
    print(f"      R²:   {r2_score(y_train, y_pred_train):.4f}")
    print(f"      MAE:  {mean_absolute_error(y_train, y_pred_train):.4f}")
    
    print("\n   Test Set:")
    print(f"      RMSE: {np.sqrt(mean_squared_error(y_test, y_pred_test)):.4f}")
    print(f"      R²:   {r2_score(y_test, y_pred_test):.4f}")
    print(f"      MAE:  {mean_absolute_error(y_test, y_pred_test):.4f}")
    
    # Cross-validation
    print("\n4️⃣  Cross-validation (5-fold)...")
    cv_scores = cross_val_score(
        model, X, y, cv=5, 
        scoring='neg_mean_squared_error'
    )
    cv_rmse = np.sqrt(-cv_scores)
    print(f"      CV RMSE: {cv_rmse.mean():.4f} (+/- {cv_rmse.std():.4f})")
    
    # Feature importance
    print("\n5️⃣  Feature Importance (Top 10):")
    print("-" * 80)
    importances = pd.DataFrame({
        'feature': FEATURE_COLS,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print(importances.head(10).to_string(index=False))
    
    # SHAP analysis
    print("\n6️⃣  Computing SHAP values...")
    explainer = shap.TreeExplainer(model)
    shap_values = explainer(X)
    
    shap_importance = pd.DataFrame({
        'feature': FEATURE_COLS,
        'shap_importance': np.abs(shap_values.values).mean(axis=0)
    }).sort_values('shap_importance', ascending=False)
    
    print("\n   SHAP Feature Importance (Top 10):")
    print(shap_importance.head(10).to_string(index=False))
    
    # Save model
    models_dir = Path(__file__).parent / 'models'
    models_dir.mkdir(exist_ok=True)
    
    model_path = models_dir / 'si_regressor.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    print(f"\n✓ Model saved to: {model_path}")
    
    # Save feature importance
    importance_path = models_dir / 'feature_importance.json'
    with open(importance_path, 'w') as f:
        json.dump({
            'lgb_importance': importances.to_dict(orient='records'),
            'shap_importance': shap_importance.to_dict(orient='records')
        }, f, indent=2)
    print(f"✓ Feature importance saved to: {importance_path}")
    
    # Save SHAP explainer
    shap_path = models_dir / 'shap_explainer.pkl'
    with open(shap_path, 'wb') as f:
        pickle.dump(explainer, f)
    print(f"✓ SHAP explainer saved to: {shap_path}")
    
    return model, importances, shap_values

def predict_example_zones(model, df):
    """Show predictions for example zones"""
    print("\n" + "=" * 80)
    print("🔮 EXAMPLE PREDICTIONS")
    print("=" * 80)
    
    X = df[FEATURE_COLS].fillna(0)
    predictions = model.predict(X)
    
    df_pred = df[['zone_name', 'suitability_index', 'recommendation']].copy()
    df_pred['predicted_si'] = predictions
    df_pred['error'] = df_pred['suitability_index'] - df_pred['predicted_si']
    
    print("\n📈 Top 5 zones (by actual SI):")
    print(df_pred.nlargest(5, 'suitability_index').to_string(index=False))
    
    print("\n📉 Bottom 5 zones (by actual SI):")
    print(df_pred.nsmallest(5, 'suitability_index').to_string(index=False))

if __name__ == "__main__":
    # Load features with SI
    features_path = Path(__file__).parent / 'data' / 'features_with_si.csv'
    
    if not features_path.exists():
        print("❌ Features with SI not found. Run compute_suitability_index.py first!")
        exit(1)
    
    df = pd.read_csv(features_path)
    
    # Train model
    model, importances, shap_values = train_si_regressor(df)
    
    # Show predictions
    predict_example_zones(model, df)
    
    print("\n" + "=" * 80)
    print("✅ REGRESSOR TRAINING COMPLETE")
    print("=" * 80)
