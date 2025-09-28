import os
import django
from django.conf import settings

# Configure Django settings
if not settings.configured:
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'spam_detector.settings')
    django.setup()

import pickle
import pandas as pd
from spam_app.models import Classification

def test_model():
    """Test function to verify the spam detection model works"""
    try:
        # Load the model
        model_path = os.path.join(settings.BASE_DIR, 'data', 'logistic_regression_spam_model.pkl')
        with open(model_path, 'rb') as file:
            model = pickle.load(file)
        print("Model loaded successfully:", type(model))
        
        # Test data - Genuine user example
        test_data = pd.DataFrame({
            'profile pic': [1],                    # Has profile picture
            'nums/length username': [0.0],         # Clean username (no numbers)
            'fullname words': [2],                 # Two-word name
            'nums/length fullname': [0.0],         # Clean full name (no numbers)
            'name==username': [0],                 # Name different from username
            'description length': [85],            # Meaningful bio
            'external URL': [1],                   # Has external link
            'private': [0],                        # Public account
            '#posts': [247],                       # Regular posting activity
            '#followers': [1285],                  # Good follower count
            '#follows': [456]                      # Reasonable following count
        })
        
        # Make prediction
        prediction = model.predict(test_data)[0]
        prediction_text = 'Spammer' if prediction == 1 else 'Genuine'
        print(f"Test prediction: {prediction_text}")
        
        return True
    except Exception as e:
        print(f"Error testing model: {str(e)}")
        return False

if __name__ == '__main__':
    test_model()