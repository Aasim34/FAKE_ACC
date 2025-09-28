#!/usr/bin/env python3
"""
Debug script to understand why the model always predicts Spammer
"""

import pandas as pd
import pickle
import numpy as np

def debug_model_behavior():
    """Debug the model's behavior with different inputs"""
    
    # Load model and training data
    model_path = 'data/logistic_regression_spam_model.pkl'
    train_path = 'data/train.csv'
    
    with open(model_path, 'rb') as file:
        model = pickle.load(file)
    
    train_data = pd.read_csv(train_path)
    
    print("🔍 MODEL DEBUG ANALYSIS")
    print("=" * 60)
    
    # Check training data distribution
    print("\n📊 TRAINING DATA DISTRIBUTION:")
    print(f"Total samples: {len(train_data)}")
    print(f"Genuine users (fake=0): {len(train_data[train_data['fake']==0])}")
    print(f"Fake users (fake=1): {len(train_data[train_data['fake']==1])}")
    
    # Show some genuine users from training data
    print("\n✅ GENUINE USERS FROM TRAINING DATA:")
    genuine_users = train_data[train_data['fake']==0].head(3)
    for i, row in genuine_users.iterrows():
        print(f"\nGenuine User {i+1}:")
        for col in ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']:
            print(f"  {col}: {row[col]}")
    
    # Test with exact same data as training
    print("\n🧪 TESTING WITH TRAINING DATA EXAMPLES:")
    feature_cols = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']
    
    # Test first genuine user from training data
    test_genuine = genuine_users.iloc[0][feature_cols].values.reshape(1, -1)
    pred_genuine = model.predict(test_genuine)[0]
    prob_genuine = model.predict_proba(test_genuine)[0]
    
    print(f"\nFirst genuine user from training:")
    print(f"  Features: {test_genuine[0]}")
    print(f"  Prediction: {'Spammer' if pred_genuine == 1 else 'Genuine'}")
    print(f"  Probabilities: Genuine={prob_genuine[0]:.3f}, Spammer={prob_genuine[1]:.3f}")
    
    # Test some fake users
    fake_users = train_data[train_data['fake']==1].head(3)
    print("\n❌ FAKE USERS FROM TRAINING DATA:")
    for i, row in fake_users.iterrows():
        print(f"\nFake User {i+1}:")
        for col in feature_cols:
            print(f"  {col}: {row[col]}")
        
        test_fake = row[feature_cols].values.reshape(1, -1)
        pred_fake = model.predict(test_fake)[0]
        prob_fake = model.predict_proba(test_fake)[0]
        print(f"  Prediction: {'Spammer' if pred_fake == 1 else 'Genuine'}")
        print(f"  Probabilities: Genuine={prob_fake[0]:.3f}, Spammer={prob_fake[1]:.3f}")
    
    # Now test our manually created data
    print("\n🔧 TESTING MANUALLY CREATED DATA:")
    
    # Create the same user profile as in our test
    manual_data = pd.DataFrame({
        'profile pic': [1],
        'nums/length username': [0.0],
        'fullname words': [2],
        'nums/length fullname': [0.0],
        'name==username': [0],
        'description length': [85],
        'external URL': [1],
        'private': [0],
        '#posts': [247],
        '#followers': [1285],
        '#follows': [456]
    })
    
    print("Manual data:")
    for col in feature_cols:
        print(f"  {col}: {manual_data[col].iloc[0]}")
    
    pred_manual = model.predict(manual_data)[0]
    prob_manual = model.predict_proba(manual_data)[0]
    print(f"  Prediction: {'Spammer' if pred_manual == 1 else 'Genuine'}")
    print(f"  Probabilities: Genuine={prob_manual[0]:.3f}, Spammer={prob_manual[1]:.3f}")
    
    # Check model coefficients
    print("\n📈 MODEL COEFFICIENTS:")
    if hasattr(model, 'coef_'):
        coefficients = model.coef_[0]
        feature_names = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']
        
        print("Feature importance (coefficients):")
        for name, coef in zip(feature_names, coefficients):
            print(f"  {name}: {coef:.4f}")
        
        print(f"\nIntercept: {model.intercept_[0]:.4f}")
    
    # Calculate what makes a user likely to be genuine
    print("\n💡 WHAT MAKES A USER GENUINE:")
    genuine_stats = train_data[train_data['fake']==0][feature_cols].describe()
    fake_stats = train_data[train_data['fake']==1][feature_cols].describe()
    
    print("\nGenuine users - key stats:")
    for col in ['profile pic', 'nums/length username', 'fullname words', 'description length', '#posts', '#followers', '#follows']:
        print(f"  {col}: mean={genuine_stats.loc['mean', col]:.3f}, std={genuine_stats.loc['std', col]:.3f}")
    
    print("\nFake users - key stats:")
    for col in ['profile pic', 'nums/length username', 'fullname words', 'description length', '#posts', '#followers', '#follows']:
        print(f"  {col}: mean={fake_stats.loc['mean', col]:.3f}, std={fake_stats.loc['std', col]:.3f}")

if __name__ == '__main__':
    debug_model_behavior()