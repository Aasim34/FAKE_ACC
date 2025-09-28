import pickle
import os
from pathlib import Path

# Global variable to cache the loaded model
_model = None

def get_model():
    """
    Load and return the trained ML model.
    Uses caching to avoid reloading the model on every request.
    """
    global _model
    
    if _model is None:
        # Get the path to the model file
        # Go up from backend/app/ to the root, then to data/
        current_dir = Path(__file__).parent
        model_path = current_dir.parent.parent.parent / "data" / "logistic_regression_spam_model.pkl"
        
        if not model_path.exists():
            raise FileNotFoundError(f"Model file not found at: {model_path}")
        
        # Load the model
        with open(model_path, 'rb') as file:
            _model = pickle.load(file)
        
        # Store the path for reference
        _model._loaded_from = str(model_path)
        
        print(f"Model loaded from: {model_path}")
        if hasattr(_model, 'feature_names_in_'):
            print(f"Model expects features: {list(_model.feature_names_in_)}")
    
    return _model