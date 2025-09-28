import pandas as pd
import re

def build_feature_frame(df):
    """
    Build feature frame from raw input data.
    Takes a DataFrame with user input and transforms it into model features.
    
    Expected model features based on training data:
    - profile pic: 1 if has profile picture, 0 otherwise
    - nums/length username: ratio of numbers to username length
    - fullname words: number of words in full name
    - nums/length fullname: ratio of numbers to fullname length  
    - name==username: 1 if name equals username, 0 otherwise
    - description length: length of bio/description
    - external URL: 1 if has external URL, 0 otherwise
    - private: 1 if private account, 0 otherwise
    - #posts: number of posts
    - #followers: number of followers
    - #follows: number of accounts following
    """
    
    # Make a copy to avoid modifying original
    features_df = df.copy()
    
    # Helper function to count numbers in text
    def count_numbers(text):
        if pd.isna(text) or text == '':
            return 0
        return len(re.findall(r'\d', str(text)))
    
    # Helper function to count words
    def count_words(text):
        if pd.isna(text) or text == '':
            return 0
        return len(str(text).split())
    
    # Process each feature - map from input names to expected model feature names
    processed_features = pd.DataFrame()
    
    # Profile picture (assuming input has 'profile_pic' or 'has_profile_pic')
    if 'profile_pic' in features_df.columns:
        processed_features['profile pic'] = features_df['profile_pic']
    elif 'has_profile_pic' in features_df.columns:
        processed_features['profile pic'] = features_df['has_profile_pic']
    else:
        processed_features['profile pic'] = 1  # Default to having profile pic
    
    # Username numeric ratio
    if 'username' in features_df.columns:
        usernames = features_df['username'].fillna('')
        processed_features['nums/length username'] = usernames.apply(
            lambda x: count_numbers(x) / max(len(str(x)), 1) if x else 0
        )
    else:
        processed_features['nums/length username'] = 0
    
    # Fullname words
    if 'fullname' in features_df.columns:
        processed_features['fullname words'] = features_df['fullname'].apply(count_words)
    elif 'full_name' in features_df.columns:
        processed_features['fullname words'] = features_df['full_name'].apply(count_words)
    else:
        processed_features['fullname words'] = 0
    
    # Fullname numeric ratio  
    if 'fullname' in features_df.columns:
        fullnames = features_df['fullname'].fillna('')
        processed_features['nums/length fullname'] = fullnames.apply(
            lambda x: count_numbers(x) / max(len(str(x)), 1) if x else 0
        )
    elif 'full_name' in features_df.columns:
        fullnames = features_df['full_name'].fillna('')
        processed_features['nums/length fullname'] = fullnames.apply(
            lambda x: count_numbers(x) / max(len(str(x)), 1) if x else 0
        )
    else:
        processed_features['nums/length fullname'] = 0
    
    # Name equals username
    if 'fullname' in features_df.columns and 'username' in features_df.columns:
        processed_features['name==username'] = (
            features_df['fullname'].fillna('') == features_df['username'].fillna('')
        ).astype(int)
    elif 'full_name' in features_df.columns and 'username' in features_df.columns:
        processed_features['name==username'] = (
            features_df['full_name'].fillna('') == features_df['username'].fillna('')
        ).astype(int)
    else:
        processed_features['name==username'] = 0
    
    # Description length
    if 'description' in features_df.columns:
        processed_features['description length'] = features_df['description'].fillna('').apply(len)
    elif 'bio' in features_df.columns:
        processed_features['description length'] = features_df['bio'].fillna('').apply(len)
    else:
        processed_features['description length'] = 0
    
    # External URL
    if 'external_url' in features_df.columns:
        processed_features['external URL'] = features_df['external_url'].fillna('').apply(
            lambda x: 1 if x and x.strip() else 0
        )
    elif 'has_external_url' in features_df.columns:
        processed_features['external URL'] = features_df['has_external_url']
    else:
        processed_features['external URL'] = 0
    
    # Private account
    if 'private' in features_df.columns:
        processed_features['private'] = features_df['private']
    elif 'is_private' in features_df.columns:
        processed_features['private'] = features_df['is_private']
    else:
        processed_features['private'] = 0
    
    # Posts count
    if 'posts' in features_df.columns:
        processed_features['#posts'] = features_df['posts']
    elif 'posts_count' in features_df.columns:
        processed_features['#posts'] = features_df['posts_count']
    else:
        processed_features['#posts'] = 0
    
    # Followers count
    if 'followers' in features_df.columns:
        processed_features['#followers'] = features_df['followers']
    elif 'followers_count' in features_df.columns:
        processed_features['#followers'] = features_df['followers_count']
    else:
        processed_features['#followers'] = 0
    
    # Following count
    if 'following' in features_df.columns:
        processed_features['#follows'] = features_df['following']
    elif 'following_count' in features_df.columns:
        processed_features['#follows'] = features_df['following_count']
    elif 'follows' in features_df.columns:
        processed_features['#follows'] = features_df['follows']
    else:
        processed_features['#follows'] = 0
    
    return processed_features