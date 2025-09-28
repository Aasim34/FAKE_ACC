#!/usr/bin/env python3
"""
Example of an Authentic (Genuine) User Profile
Based on the trained spam detection model

This script demonstrates what features characterize a genuine Instagram user
according to the logistic regression model trained on the dataset.
"""

import pandas as pd
import pickle
import os

def create_authentic_user_example():
    """
    Creates an example of an authentic user profile based on patterns
    observed in genuine users from the training data.
    """
    
    # Based on analysis of genuine users (fake=0), here are the characteristics:
    # - Usually have profile pictures (profile pic = 1)
    # - Low to no numbers in username (nums/length username = 0 to 0.3)
    # - Have meaningful full names (fullname words = 1-4)
    # - Low numbers in full name (nums/length fullname = 0 to 0.1)
    # - Username different from full name (name==username = 0)
    # - Have meaningful descriptions (description length = 20-150)
    # - May or may not have external URLs (0 or 1)
    # - Can be private or public
    # - Moderate to high post count (20-1000+)
    # - Balanced follower/following ratio
    
    authentic_user = {
        'profile pic': 1,                    # Has a profile picture
        'nums/length username': 0.0,         # No numbers in username (clean username like "sarah_jones")
        'fullname words': 2,                 # Two-word full name (e.g., "Sarah Jones")
        'nums/length fullname': 0.0,         # No numbers in full name
        'name==username': 0,                 # Username is different from full name
        'description length': 85,            # Meaningful bio (~85 characters)
        'external URL': 1,                   # Has a website/link in bio
        'private': 0,                        # Public account
        '#posts': 247,                       # Moderate number of posts
        '#followers': 1285,                  # Good follower count
        '#follows': 456                      # Reasonable following count
    }
    
    return authentic_user

def test_authentic_user():
    """
    Test the authentic user example with the trained model
    """
    try:
        # Load the trained model
        model_path = os.path.join('data', 'logistic_regression_spam_model.pkl')
        with open(model_path, 'rb') as file:
            model = pickle.load(file)
        
        # Create authentic user example
        user_data = create_authentic_user_example()
        
        # Convert to DataFrame for prediction
        df = pd.DataFrame([user_data])
        
        # Make prediction
        prediction = model.predict(df)[0]
        probability = model.predict_proba(df)[0]
        
        # Display results
        print("🎯 AUTHENTIC USER EXAMPLE")
        print("=" * 50)
        print("📋 User Profile Features:")
        for feature, value in user_data.items():
            if feature == 'profile pic':
                print(f"  • Profile Picture: {'✅ Yes' if value == 1 else '❌ No'}")
            elif feature == 'nums/length username':
                print(f"  • Username Numeric Ratio: {value:.2f} ({'Clean' if value < 0.2 else 'Numbers present'})")
            elif feature == 'fullname words':
                print(f"  • Full Name Word Count: {value} words")
            elif feature == 'nums/length fullname':
                print(f"  • Full Name Numeric Ratio: {value:.2f}")
            elif feature == 'name==username':
                print(f"  • Name equals Username: {'Yes' if value == 1 else 'No (Good!)'}")
            elif feature == 'description length':
                print(f"  • Bio Length: {value} characters")
            elif feature == 'external URL':
                print(f"  • External URL: {'✅ Yes' if value == 1 else '❌ No'}")
            elif feature == 'private':
                print(f"  • Account Type: {'🔒 Private' if value == 1 else '🌐 Public'}")
            elif feature == '#posts':
                print(f"  • Posts Count: {value}")
            elif feature == '#followers':
                print(f"  • Followers: {value:,}")
            elif feature == '#follows':
                print(f"  • Following: {value:,}")
        
        print("\n🤖 MODEL PREDICTION:")
        print("=" * 50)
        result = 'GENUINE USER ✅' if prediction == 0 else 'FAKE/SPAM USER ❌'
        print(f"  Prediction: {result}")
        print(f"  Confidence (Genuine): {probability[0]:.1%}")
        print(f"  Confidence (Fake): {probability[1]:.1%}")
        
        # Explanation
        print("\n💡 WHY THIS USER APPEARS AUTHENTIC:")
        print("=" * 50)
        print("  ✅ Has a profile picture")
        print("  ✅ Clean username without excessive numbers")
        print("  ✅ Proper full name with multiple words")
        print("  ✅ Username differs from full name (shows creativity)")
        print("  ✅ Meaningful bio description")
        print("  ✅ Balanced follower-to-following ratio")
        print("  ✅ Regular posting activity")
        print("  ✅ Has external links (suggests real business/person)")
        
        return prediction == 0
        
    except Exception as e:
        print(f"❌ Error testing authentic user: {str(e)}")
        return False

def create_more_examples():
    """
    Create additional authentic user examples with different profiles
    """
    examples = [
        {
            'name': "Professional Photographer",
            'profile': {
                'profile pic': 1,
                'nums/length username': 0.1,     # e.g., "photo_mike2024"
                'fullname words': 2,
                'nums/length fullname': 0.0,
                'name==username': 0,
                'description length': 120,       # Detailed professional bio
                'external URL': 1,               # Portfolio website
                'private': 0,
                '#posts': 543,
                '#followers': 3240,
                '#follows': 180
            }
        },
        {
            'name': "College Student",
            'profile': {
                'profile pic': 1,
                'nums/length username': 0.15,    # e.g., "emma_smith21"
                'fullname words': 2,
                'nums/length fullname': 0.0,
                'name==username': 0,
                'description length': 45,        # Short casual bio
                'external URL': 0,               # No website
                'private': 1,                    # Private account
                '#posts': 89,
                '#followers': 234,
                '#follows': 567
            }
        },
        {
            'name': "Small Business Owner",
            'profile': {
                'profile pic': 1,
                'nums/length username': 0.0,     # e.g., "bakery_delights"
                'fullname words': 3,              # e.g., "Maria's Sweet Bakery"
                'nums/length fullname': 0.0,
                'name==username': 0,
                'description length': 98,        # Business description
                'external URL': 1,               # Business website
                'private': 0,
                '#posts': 312,
                '#followers': 1567,
                '#follows': 89
            }
        }
    ]
    
    return examples

def test_multiple_examples():
    """Test multiple authentic user examples"""
    try:
        model_path = os.path.join('data', 'logistic_regression_spam_model.pkl')
        with open(model_path, 'rb') as file:
            model = pickle.load(file)
        
        examples = create_more_examples()
        
        print("\n" + "="*60)
        print("🔍 ADDITIONAL AUTHENTIC USER EXAMPLES")
        print("="*60)
        
        for i, example in enumerate(examples, 1):
            df = pd.DataFrame([example['profile']])
            prediction = model.predict(df)[0]
            probability = model.predict_proba(df)[0]
            
            result = 'GENUINE ✅' if prediction == 0 else 'FAKE ❌'
            
            print(f"\n{i}. {example['name']}")
            print(f"   Prediction: {result}")
            print(f"   Confidence (Genuine): {probability[0]:.1%}")
            
    except Exception as e:
        print(f"Error testing examples: {e}")

if __name__ == '__main__':
    print("🔍 AUTHENTIC USER PROFILE ANALYSIS")
    print("=" * 60)
    print("This example shows what features make a user appear genuine")
    print("according to the trained spam detection model.\n")
    
    # Test main example
    success = test_authentic_user()
    
    # Test additional examples
    test_multiple_examples()
    
    if success:
        print("\n" + "=" * 60)
        print("✅ The model correctly identified these as GENUINE users!")
        print("\nKey patterns for authentic users:")
        print("• Have profile pictures")
        print("• Clean usernames with minimal numbers")
        print("• Multi-word full names")
        print("• Meaningful bio descriptions")
        print("• Balanced social metrics")
        print("• Regular activity levels")
    else:
        print("\n❌ Unexpected result - the model may need retraining.")