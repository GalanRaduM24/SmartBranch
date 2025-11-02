"""
RandomForest Classifier: Predict Skip/ATM/Branch recommendation
"""
import pandas as pd
import numpy as np
from pathlib import Path
import pickle
import json

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, f1_score, classification_report, 
    confusion_matrix
)

# Same features as regressor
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

def train_action_classifier(df):
    """Train RandomForest to classify Skip/ATM/Branch"""
    print("=" * 80)
    print("🎯 TRAINING ACTION CLASSIFIER (RandomForest)")
    print("=" * 80)
    
    # Prepare data
    print("\n1️⃣  Preparing training data...")
    X = df[FEATURE_COLS].fillna(0)
    y = df['recommendation']  # Skip/ATM/Branch labels
    
    print(f"   Features: {X.shape[1]}")
    print(f"   Samples: {X.shape[0]}")
    print(f"\n   Class distribution:")
    print(y.value_counts().to_string())
    
    # Check if we have enough samples for all classes
    class_counts = y.value_counts()
    if len(class_counts) < 2:
        print("\n⚠️  WARNING: Only 1 class found. Need at least 2 classes to train classifier.")
        print("   Adjusting SI thresholds to create more diverse labels...")
        
        # Create more balanced classes by adjusting thresholds
        df['recommendation_adjusted'] = pd.cut(
            df['suitability_index'],
            bins=[0, 0.45, 0.55, 1.0],
            labels=['Skip', 'ATM', 'Branch'],
            include_lowest=True
        )
        y = df['recommendation_adjusted']
        print(f"\n   Adjusted class distribution:")
        print(y.value_counts().to_string())
    
    # Train/test split (stratified if possible)
    if y.nunique() >= 2:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
    else:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
    
    print(f"   Train: {len(X_train)}, Test: {len(X_test)}")
    
    # Train RandomForest
    print("\n2️⃣  Training RandomForest...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=4,
        min_samples_leaf=2,
        random_state=42,
        class_weight='balanced'  # Handle class imbalance
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    print("\n3️⃣  Evaluating performance...")
    y_pred_train = model.predict(X_train)
    y_pred_test = model.predict(X_test)
    
    print("\n   Training Set:")
    print(f"      Accuracy: {accuracy_score(y_train, y_pred_train):.4f}")
    print(f"      F1 (macro): {f1_score(y_train, y_pred_train, average='macro', zero_division=0):.4f}")
    
    print("\n   Test Set:")
    print(f"      Accuracy: {accuracy_score(y_test, y_pred_test):.4f}")
    print(f"      F1 (macro): {f1_score(y_test, y_pred_test, average='macro', zero_division=0):.4f}")
    
    # Classification report
    print("\n4️⃣  Classification Report (Test Set):")
    print("-" * 80)
    print(classification_report(y_test, y_pred_test, zero_division=0))
    
    # Confusion matrix
    print("\n5️⃣  Confusion Matrix (Test Set):")
    print("-" * 80)
    cm = confusion_matrix(y_test, y_pred_test)
    cm_df = pd.DataFrame(
        cm,
        index=[f"True_{c}" for c in model.classes_],
        columns=[f"Pred_{c}" for c in model.classes_]
    )
    print(cm_df)
    
    # Feature importance
    print("\n6️⃣  Feature Importance (Top 10):")
    print("-" * 80)
    importances = pd.DataFrame({
        'feature': FEATURE_COLS,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print(importances.head(10).to_string(index=False))
    
    # Save model
    models_dir = Path(__file__).parent / 'models'
    models_dir.mkdir(exist_ok=True)
    
    model_path = models_dir / 'action_classifier.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    print(f"\n✓ Model saved to: {model_path}")
    
    # Save metadata
    metadata_path = models_dir / 'classifier_metadata.json'
    with open(metadata_path, 'w') as f:
        json.dump({
            'classes': model.classes_.tolist(),
            'n_features': len(FEATURE_COLS),
            'feature_names': FEATURE_COLS,
            'test_accuracy': float(accuracy_score(y_test, y_pred_test)),
            'test_f1_macro': float(f1_score(y_test, y_pred_test, average='macro', zero_division=0)),
            'feature_importance': importances.to_dict(orient='records')
        }, f, indent=2)
    print(f"✓ Metadata saved to: {metadata_path}")
    
    return model, importances

def predict_with_probabilities(model, df):
    """Show predictions with confidence scores"""
    print("\n" + "=" * 80)
    print("🔮 PREDICTIONS WITH CONFIDENCE")
    print("=" * 80)
    
    X = df[FEATURE_COLS].fillna(0)
    predictions = model.predict(X)
    probabilities = model.predict_proba(X)
    
    df_pred = df[['zone_name', 'suitability_index', 'recommendation']].copy()
    df_pred['predicted_action'] = predictions
    
    # Add probability for predicted class
    max_proba = probabilities.max(axis=1)
    df_pred['confidence'] = max_proba
    
    df_pred['match'] = df_pred['recommendation'] == df_pred['predicted_action']
    
    print(f"\n✓ Overall accuracy: {df_pred['match'].mean():.1%}")
    
    print("\n📊 High confidence predictions (top 10):")
    high_conf = df_pred.nlargest(10, 'confidence')[
        ['zone_name', 'suitability_index', 'predicted_action', 'confidence', 'match']
    ]
    print(high_conf.to_string(index=False))
    
    print("\n⚠️  Low confidence predictions (bottom 5):")
    low_conf = df_pred.nsmallest(5, 'confidence')[
        ['zone_name', 'suitability_index', 'predicted_action', 'confidence', 'match']
    ]
    print(low_conf.to_string(index=False))

if __name__ == "__main__":
    # Load features with SI
    features_path = Path(__file__).parent / 'data' / 'features_with_si.csv'
    
    if not features_path.exists():
        print("❌ Features with SI not found. Run compute_suitability_index.py first!")
        exit(1)
    
    df = pd.read_csv(features_path)
    
    # Train model
    model, importances = train_action_classifier(df)
    
    # Show predictions
    predict_with_probabilities(model, df)
    
    print("\n" + "=" * 80)
    print("✅ CLASSIFIER TRAINING COMPLETE")
    print("=" * 80)
