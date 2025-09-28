import pickle
import sys
import os

model_path = "D:/fake/data/logistic_regression_spam_model.pkl"

try:
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    
    print(f"✅ Model loaded successfully!")
    print(f"Model type: {type(model).__name__}")
    
    if hasattr(model, 'feature_names_in_'):
        print(f"Features expected: {list(model.feature_names_in_)}")
    else:
        print("⚠️  Model doesn't have feature_names_in_ attribute")
    
    # Test if model can make predictions
    if hasattr(model, 'predict') and hasattr(model, 'predict_proba'):
        print("✅ Model has predict and predict_proba methods")
        
        # Try a dummy prediction with the expected number of features
        import numpy as np
        n_features = len(getattr(model, 'feature_names_in_', []))
        if n_features > 0:
            dummy_input = np.zeros((1, n_features))
            pred = model.predict(dummy_input)
            proba = model.predict_proba(dummy_input)
            print(f"✅ Model prediction works: {pred[0]} with probabilities: {proba[0]}")
        else:
            print("⚠️  Cannot determine number of features")
    else:
        print("❌ Model missing predict/predict_proba methods")
        
except Exception as e:
    print(f"❌ Error loading model: {e}")