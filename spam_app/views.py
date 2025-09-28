from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import UserCreationForm
from django.contrib import messages
import pickle
import pandas as pd
import os
from django.conf import settings
from .models import Classification
from django.http import JsonResponse, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt
import json

# Module-level cache to store model
_cached_model = None
_cached_training_data = None

def load_model():
    """Load the model lazily when needed"""
    global _cached_model, _cached_training_data
    
    if _cached_model is None:
        try:
            model_path = os.path.join(settings.BASE_DIR, 'data', 'logistic_regression_spam_model.pkl')
            with open(model_path, 'rb') as file:
                _cached_model = pickle.load(file)
            print("Model loaded successfully:", type(_cached_model))
        except FileNotFoundError:
            print("Model file not found. Please make sure the model is trained and saved.")
            _cached_model = None
    
    if _cached_training_data is None:
        try:
            train_path = os.path.join(settings.BASE_DIR, 'data', 'train.csv')
            _cached_training_data = pd.read_csv(train_path)
        except FileNotFoundError:
            print("Training data file not found.")
            _cached_training_data = None
    
    return _cached_model

def login_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('home')
        else:
            messages.error(request, 'Invalid credentials')
    return render(request, 'login.html')

def register_view(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Account created successfully')
            return redirect('login')
    else:
        form = UserCreationForm()
    return render(request, 'register.html', {'form': form})

def home_view(request):
    if not request.user.is_authenticated:
        return redirect('login')
    classifications = Classification.objects.filter(user=request.user).order_by('-created_at')
    return render(request, 'home.html', {'classifications': classifications})

def input_form_view(request):
    if not request.user.is_authenticated:
        return redirect('login')
    return render(request, 'input_form.html')

def result_view(request):
    if not request.user.is_authenticated:
        return redirect('login')
    
    if request.method == 'POST':
        # Extract data from the form
        profile_picture = bool(int(request.POST.get('profile_picture', 0)))
        username = request.POST.get('username', '')
        full_name = request.POST.get('full_name', '')
        description = request.POST.get('description', '')
        has_external_url = bool(int(request.POST.get('has_external_url', 0)))
        private_account = bool(int(request.POST.get('private_account', 0)))
        number_of_posts = int(request.POST.get('number_of_posts', 0))
        number_of_followers = int(request.POST.get('number_of_followers', 0))
        number_of_follows = int(request.POST.get('number_of_follows', 0))

        # Log the received data
        print(f"Received data: {profile_picture}, {username}, {full_name}, {description}, {has_external_url}, {private_account}, {number_of_posts}, {number_of_followers}, {number_of_follows}")
        
        # Prepare data for prediction
        data = pd.DataFrame({
            'Profile Picture': [profile_picture],
            'Username': [username],
            'Full Name': [full_name],
            'Description': [description],
            'Has External URL': [has_external_url],
            'Private Account': [private_account],
            'Number of Posts': [number_of_posts],
            'Number of Followers': [number_of_followers],
            'Number of Follows': [number_of_follows]
        })

        # Feature engineering - Calculate features to match training data format
        def count_numbers_in_string(s):
            """Count numeric characters in a string"""
            return sum(c.isdigit() for c in str(s))
        
        def calculate_numeric_ratio(s):
            """Calculate ratio of numeric characters to total length"""
            s_str = str(s)
            if len(s_str) == 0:
                return 0.0
            return count_numbers_in_string(s_str) / len(s_str)
        
        # Calculate features exactly as in training data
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

        # Load model and align features to match training data exactly
        print("Loading model...")
        loaded_model = load_model()
        print(f"Model loaded: {loaded_model is not None}")
        
        if loaded_model is None:
            messages.error(request, 'Prediction model not available. Please train the model first.')
            return redirect('input_form')

        # Determine expected feature columns from the trained model
        if hasattr(loaded_model, 'feature_names_in_'):
            expected_cols = list(loaded_model.feature_names_in_)
            print(f"Model expected features: {expected_cols}")
        else:
            expected_cols = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']

        # Select and order features to match training data exactly
        data_for_prediction = data.reindex(columns=expected_cols, fill_value=0)
        
        print(f"Final data for prediction: {data_for_prediction}")
        print(f"Data types: {data_for_prediction.dtypes}")
        print(f"Data values: {data_for_prediction.iloc[0].to_dict()}")
        
        # Additional debugging for key features
        print(f"\nDEBUG - Key feature values:")
        if 'nums/length username' in data_for_prediction.columns:
            print(f"  username: '{username}' -> nums/length: {data_for_prediction['nums/length username'].iloc[0]:.3f}")
        if 'nums/length fullname' in data_for_prediction.columns:
            print(f"  full_name: '{full_name}' -> nums/length: {data_for_prediction['nums/length fullname'].iloc[0]:.3f}")
        if 'fullname words' in data_for_prediction.columns:
            print(f"  fullname words: {data_for_prediction['fullname words'].iloc[0]}")
        if 'name==username' in data_for_prediction.columns:
            print(f"  name==username: {data_for_prediction['name==username'].iloc[0]}")
        if 'description length' in data_for_prediction.columns:
            print(f"  description length: {data_for_prediction['description length'].iloc[0]}")
        
        print(f"Prepared Data after feature engineering and renaming: {data_for_prediction}")


        # Proceed with prediction
        try:
            prediction = loaded_model.predict(data_for_prediction)[0]
            prediction_proba = loaded_model.predict_proba(data_for_prediction)[0]
            prediction_text = 'Spammer' if prediction == 1 else 'Genuine'
            confidence = prediction_proba[1] if prediction == 1 else prediction_proba[0]
            print(f"Prediction result: {prediction_text} (confidence: {confidence:.2%})")
            print(f"Raw prediction value: {prediction}")
            print(f"Prediction probabilities: Genuine={prediction_proba[0]:.3f}, Spammer={prediction_proba[1]:.3f}")
        except Exception as e:
            print(f"Prediction error: {str(e)}")
            print(f"Data shape: {data_for_prediction.shape}")
            print(f"Data columns: {list(data_for_prediction.columns)}")
            messages.error(request, f'Prediction error: {str(e)}')
            return redirect('input_form')

        # Save classification
        classification = Classification(
            user=request.user,
            profile_picture=profile_picture,
            username=username,
            full_name=full_name,
            description=description,
            has_external_url=has_external_url,
            private_account=private_account,
            number_of_posts=number_of_posts,
            number_of_followers=number_of_followers,
            number_of_follows=number_of_follows,
            prediction=prediction_text
        )
        classification.save()

        return render(request, 'result.html', {'prediction': prediction_text, 'classification': classification})
    
    return redirect('input_form')

@csrf_exempt
def api_health(request):
    resp = JsonResponse({'status': 'ok'})
    resp['Access-Control-Allow-Origin'] = '*'
    return resp

@csrf_exempt
def api_predict(request):
    """
    JSON API for prediction with CORS enabled for local development.
    Accepts JSON body with keys:
    profile_picture (bool), username (str), full_name (str), description (str),
    has_external_url (bool), private_account (bool), number_of_posts (int),
    number_of_followers (int), number_of_follows (int)
    """
    if request.method != 'POST':
        resp = JsonResponse({'error': 'Method not allowed'}, status=405)
        resp['Access-Control-Allow-Origin'] = '*'
        resp['Access-Control-Allow-Headers'] = 'Content-Type'
        resp['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
        return resp

    # Handle preflight CORS
    if request.method == 'OPTIONS':
        resp = JsonResponse({})
        resp['Access-Control-Allow-Origin'] = '*'
        resp['Access-Control-Allow-Headers'] = 'Content-Type'
        resp['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
        return resp

    try:
        payload = json.loads(request.body.decode('utf-8'))
    except Exception:
        resp = JsonResponse({'error': 'Invalid JSON body'}, status=400)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    # Build DataFrame similar to form flow
    required_keys = ['profile_picture','username','full_name','description','has_external_url','private_account','number_of_posts','number_of_followers','number_of_follows']
    missing = [k for k in required_keys if k not in payload]
    if missing:
        resp = JsonResponse({'error': f'Missing keys: {missing}'}, status=400)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    data = pd.DataFrame({
        'Profile Picture': [bool(payload['profile_picture'])],
        'Username': [payload['username']],
        'Full Name': [payload['full_name']],
        'Description': [payload.get('description') or ''],
        'Has External URL': [bool(payload['has_external_url'])],
        'Private Account': [bool(payload['private_account'])],
        'Number of Posts': [int(payload['number_of_posts'])],
        'Number of Followers': [int(payload['number_of_followers'])],
        'Number of Follows': [int(payload['number_of_follows'])]
    })

    # Feature engineering (same as UI)
    def count_numbers_in_string(s):
        return sum(c.isdigit() for c in str(s))

    def calculate_numeric_ratio(s):
        s_str = str(s)
        if len(s_str) == 0:
            return 0.0
        return count_numbers_in_string(s_str) / len(s_str)

    data['fullname words'] = data['Full Name'].apply(lambda x: len(str(x).split()) if str(x).strip() else 0)
    data['name==username'] = data.apply(lambda row: 1 if str(row['Full Name']).lower().strip() == str(row['Username']).lower().strip() else 0, axis=1)
    data['nums/length fullname'] = data['Full Name'].apply(calculate_numeric_ratio)
    data['nums/length username'] = data['Username'].apply(calculate_numeric_ratio)
    data['private'] = data['Private Account'].apply(lambda x: 1 if x else 0)
    data['description length'] = data['Description'].apply(lambda x: len(str(x)) if str(x).strip() else 0)
    data['external URL'] = data['Has External URL'].apply(lambda x: 1 if x else 0)
    data['profile pic'] = data['Profile Picture'].apply(lambda x: 1 if x else 0)
    data['#posts'] = data['Number of Posts']
    data['#followers'] = data['Number of Followers']
    data['#follows'] = data['Number of Follows']

    # Load model
    loaded_model = load_model()
    if loaded_model is None:
        resp = JsonResponse({'error': 'Model not available'}, status=503)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    # Align columns to model expectations
    if hasattr(loaded_model, 'feature_names_in_'):
        expected_cols = list(loaded_model.feature_names_in_)
    else:
        expected_cols = ['profile pic', 'nums/length username', 'fullname words', 'nums/length fullname', 'name==username', 'description length', 'external URL', 'private', '#posts', '#followers', '#follows']

    data_for_prediction = data.reindex(columns=expected_cols, fill_value=0)

    pred = int(loaded_model.predict(data_for_prediction)[0])
    proba = loaded_model.predict_proba(data_for_prediction)[0]
    prediction_text = 'Spammer' if pred == 1 else 'Genuine'

    resp = JsonResponse({
        'prediction': pred,
        'label': prediction_text,
        'probabilities': {'genuine': float(proba[0]), 'spammer': float(proba[1])},
        'features_used': expected_cols,
        'aligned_row': data_for_prediction.iloc[0].to_dict(),
    })
    resp['Access-Control-Allow-Origin'] = '*'
    return resp

def old_classifications_view(request):
    if not request.user.is_authenticated:
        return redirect('login')
    classifications = Classification.objects.filter(user=request.user).order_by('-created_at')
    return render(request, 'old_classifications.html', {'classifications': classifications})

def logout_view(request):
    logout(request)
    return redirect('login')
