#!/usr/bin/env python3
"""
Test script to replicate Django feature engineering exactly
"""

import pandas as pd

def test_django_feature_engineering():
    """Replicate the exact Django feature engineering process"""
    
    print("🧪 TESTING DJANGO FEATURE ENGINEERING")
    print("=" * 50)
    
    # Simulate typical form input that causes issues
    test_cases = [
        {
            'name': 'Good User',
            'data': {
                'Profile Picture': [True],
                'Username': ['sarah_jones'],
                'Full Name': ['Sarah Jones'],
                'Description': ['Professional photographer 📸'],
                'Has External URL': [True],
                'Private Account': [False],
                'Number of Posts': [247],
                'Number of Followers': [1285],
                'Number of Follows': [456]
            }
        },
        {
            'name': 'Problematic User (mdvasim)',
            'data': {
                'Profile Picture': [True],
                'Username': ['mdvasim'],
                'Full Name': ['Mohammad Vasim'],
                'Description': [''],
                'Has External URL': [True],
                'Private Account': [False],
                'Number of Posts': [247],
                'Number of Followers': [1285],
                'Number of Follows': [456]
            }
        }
    ]
    
    for test_case in test_cases:
        print(f"\n📋 Testing: {test_case['name']}")
        print("-" * 30)
        
        data = pd.DataFrame(test_case['data'])
        
        # EXACT same feature engineering as Django
        def count_numbers_in_string(s):
            return sum(c.isdigit() for c in str(s))
        
        def calculate_numeric_ratio(s):
            s_str = str(s)
            if len(s_str) == 0:
                return 0.0
            return count_numbers_in_string(s_str) / len(s_str)
        
        # Calculate features exactly as in Django views.py
        data['fullname words'] = data['Full Name'].apply(lambda x: len(str(x).split()) if str(x).strip() else 0)
        data['name==username'] = data.apply(lambda row: 1 if str(row['Full Name']).lower().strip() == str(row['Username']).lower().strip() else 0, axis=1)
        data['nums/length fullname'] = data['Full Name'].apply(calculate_numeric_ratio)
        data['nums/length username'] = data['Username'].apply(calculate_numeric_ratio)
        data['private'] = data['Private Account'].apply(lambda x: 1 if x else 0)
        data['description length'] = data['Description'].apply(lambda x: len(str(x)) if str(x).strip() else 0)
        data['external URL'] = data['Has External URL'].apply(lambda x: 1 if x else 0)
        
        # Rename columns and ensure profile pic is properly converted
        data['profile pic'] = data['Profile Picture'].apply(lambda x: 1 if x else 0)
        data['#posts'] = data['Number of Posts']
        data['#followers'] = data['Number of Followers']
        data['#follows'] = data['Number of Follows']
        
        # Select and order features exactly as Django
        feature_columns = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']
        data_for_prediction = data[feature_columns]
        
        print("Input data:")
        for key, value in test_case['data'].items():
            print(f"  {key}: {value[0]}")
        
        print("\nProcessed features:")
        for col in feature_columns:
            value = data_for_prediction[col].iloc[0]
            print(f"  {col}: {value}")
        
        # Test with model
        import pickle
        with open('data/logistic_regression_spam_model.pkl', 'rb') as file:
            model = pickle.load(file)
        
        prediction = model.predict(data_for_prediction)[0]
        probabilities = model.predict_proba(data_for_prediction)[0]
        result = 'Spammer' if prediction == 1 else 'Genuine'
        
        print(f"\nPrediction: {result}")
        print(f"Probabilities: Genuine={probabilities[0]:.3f}, Spammer={probabilities[1]:.3f}")

if __name__ == '__main__':
    test_django_feature_engineering()