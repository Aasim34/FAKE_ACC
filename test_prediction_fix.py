#!/usr/bin/env python3
"""
Test script to verify the prediction fix is working correctly
"""

import pandas as pd
import pickle
import os

def count_numbers_in_string(s):
    """Count numeric characters in a string"""
    return sum(c.isdigit() for c in str(s))

def calculate_numeric_ratio(s):
    """Calculate ratio of numeric characters to total length"""
    s_str = str(s)
    if len(s_str) == 0:
        return 0.0
    return count_numbers_in_string(s_str) / len(s_str)

def test_authentic_user():
    """Test with an authentic user profile"""
    print("🧪 TESTING AUTHENTIC USER PREDICTION")
    print("=" * 50)
    
    # Load model
    model_path = os.path.join('data', 'logistic_regression_spam_model.pkl')
    with open(model_path, 'rb') as file:
        model = pickle.load(file)
    
    # Create test data - simulating what comes from Django form
    form_data = {
        'Profile Picture': [True],
        'Username': ['sarah_jones'],
        'Full Name': ['Sarah Jones'],
        'Description': ['Professional photographer based in NYC. Love capturing life\'s beautiful moments! 📸'],
        'Has External URL': [True],
        'Private Account': [False],
        'Number of Posts': [247],
        'Number of Followers': [1285],
        'Number of Follows': [456]
    }
    
    data = pd.DataFrame(form_data)
    
    # Apply the SAME feature engineering as in views.py
    data['fullname words'] = data['Full Name'].apply(lambda x: len(str(x).split()) if str(x).strip() else 0)
    data['name==username'] = data.apply(lambda row: 1 if str(row['Full Name']).lower().strip() == str(row['Username']).lower().strip() else 0, axis=1)
    data['nums/length fullname'] = data['Full Name'].apply(calculate_numeric_ratio)
    data['nums/length username'] = data['Username'].apply(calculate_numeric_ratio)
    data['private'] = data['Private Account'].apply(lambda x: 1 if x else 0)
    data['description length'] = data['Description'].apply(lambda x: len(str(x)) if str(x).strip() else 0)
    data['external URL'] = data['Has External URL'].apply(lambda x: 1 if x else 0)
    
    # Rename columns
    data['profile pic'] = data['Profile Picture'].apply(lambda x: 1 if x else 0)
    data['#posts'] = data['Number of Posts']
    data['#followers'] = data['Number of Followers']
    data['#follows'] = data['Number of Follows']
    
    # Select features in correct order
    feature_columns = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']
    data_for_prediction = data[feature_columns]
    
    print("📋 Processed Features:")
    for col in feature_columns:
        value = data_for_prediction[col].iloc[0]
        print(f"  • {col}: {value}")
    
    # Make prediction
    prediction = model.predict(data_for_prediction)[0]
    prediction_proba = model.predict_proba(data_for_prediction)[0]
    prediction_text = 'Spammer' if prediction == 1 else 'Genuine'
    
    print(f"\n🤖 PREDICTION RESULT:")
    print(f"  • Result: {prediction_text}")
    print(f"  • Confidence (Genuine): {prediction_proba[0]:.1%}")
    print(f"  • Confidence (Spammer): {prediction_proba[1]:.1%}")
    
    return prediction == 0  # Should be genuine (0)

def test_spam_user():
    """Test with a spam user profile"""
    print("\n🧪 TESTING SPAM USER PREDICTION")
    print("=" * 50)
    
    # Load model
    model_path = os.path.join('data', 'logistic_regression_spam_model.pkl')
    with open(model_path, 'rb') as file:
        model = pickle.load(file)
    
    # Create test data for typical spam account
    form_data = {
        'Profile Picture': [False],  # No profile pic
        'Username': ['user12345678'],  # Numbers in username
        'Full Name': ['user12345678'],  # Same as username
        'Description': [''],  # No description
        'Has External URL': [False],
        'Private Account': [False],
        'Number of Posts': [0],  # No posts
        'Number of Followers': [50],  # Few followers
        'Number of Follows': [1000]  # Following many
    }
    
    data = pd.DataFrame(form_data)
    
    # Apply the SAME feature engineering as in views.py
    data['fullname words'] = data['Full Name'].apply(lambda x: len(str(x).split()) if str(x).strip() else 0)
    data['name==username'] = data.apply(lambda row: 1 if str(row['Full Name']).lower().strip() == str(row['Username']).lower().strip() else 0, axis=1)
    data['nums/length fullname'] = data['Full Name'].apply(calculate_numeric_ratio)
    data['nums/length username'] = data['Username'].apply(calculate_numeric_ratio)
    data['private'] = data['Private Account'].apply(lambda x: 1 if x else 0)
    data['description length'] = data['Description'].apply(lambda x: len(str(x)) if str(x).strip() else 0)
    data['external URL'] = data['Has External URL'].apply(lambda x: 1 if x else 0)
    
    # Rename columns
    data['profile pic'] = data['Profile Picture'].apply(lambda x: 1 if x else 0)
    data['#posts'] = data['Number of Posts']
    data['#followers'] = data['Number of Followers']
    data['#follows'] = data['Number of Follows']
    
    # Select features in correct order
    feature_columns = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']
    data_for_prediction = data[feature_columns]
    
    print("📋 Processed Features:")
    for col in feature_columns:
        value = data_for_prediction[col].iloc[0]
        print(f"  • {col}: {value}")
    
    # Make prediction
    prediction = model.predict(data_for_prediction)[0]
    prediction_proba = model.predict_proba(data_for_prediction)[0]
    prediction_text = 'Spammer' if prediction == 1 else 'Genuine'
    
    print(f"\n🤖 PREDICTION RESULT:")
    print(f"  • Result: {prediction_text}")
    print(f"  • Confidence (Genuine): {prediction_proba[0]:.1%}")
    print(f"  • Confidence (Spammer): {prediction_proba[1]:.1%}")
    
    return prediction == 1  # Should be spam (1)

if __name__ == '__main__':
    print("🔧 TESTING PREDICTION FIX")
    print("=" * 60)
    print("This test verifies that the feature engineering fix works correctly")
    print("and that the model can distinguish between genuine and spam users.\n")
    
    try:
        # Test authentic user
        authentic_correct = test_authentic_user()
        
        # Test spam user  
        spam_correct = test_spam_user()
        
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY:")
        print(f"✅ Authentic user classified correctly: {authentic_correct}")
        print(f"✅ Spam user classified correctly: {spam_correct}")
        
        if authentic_correct and spam_correct:
            print("\n🎉 SUCCESS! The prediction fix is working correctly!")
            print("The model can now distinguish between genuine and spam accounts.")
        else:
            print("\n⚠️  Some predictions may still need adjustment.")
            print("Consider retraining the model if needed.")
            
    except Exception as e:
        print(f"❌ Error during testing: {str(e)}")