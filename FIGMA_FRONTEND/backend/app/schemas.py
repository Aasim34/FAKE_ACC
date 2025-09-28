from pydantic import BaseModel
from typing import List, Dict, Optional

class PredictRequest(BaseModel):
    """Request model for prediction endpoint"""
    username: Optional[str] = ""
    fullname: Optional[str] = ""
    full_name: Optional[str] = ""  # Alternative field name
    description: Optional[str] = ""
    bio: Optional[str] = ""  # Alternative field name
    external_url: Optional[str] = ""
    profile_pic: Optional[int] = 1
    has_profile_pic: Optional[int] = 1  # Alternative field name
    private: Optional[int] = 0
    is_private: Optional[int] = 0  # Alternative field name
    posts: Optional[int] = 0
    posts_count: Optional[int] = 0  # Alternative field name
    followers: Optional[int] = 0
    followers_count: Optional[int] = 0  # Alternative field name
    following: Optional[int] = 0
    following_count: Optional[int] = 0  # Alternative field name
    follows: Optional[int] = 0  # Alternative field name

    class Config:
        # Example request body
        schema_extra = {
            "example": {
                "username": "john_doe123",
                "fullname": "John Doe",
                "description": "Love traveling and photography!",
                "external_url": "https://johndoe.com",
                "profile_pic": 1,
                "private": 0,
                "posts": 150,
                "followers": 1200,
                "following": 800
            }
        }

class PredictResponse(BaseModel):
    """Response model for prediction endpoint"""
    prediction: int  # 0 = genuine, 1 = spammer
    label: str  # "Genuine" or "Spammer"
    probabilities: Dict[str, float]  # {"genuine": 0.8, "spammer": 0.2}
    features_used: List[str]  # List of feature names used by the model
    aligned_row: Dict[str, float]  # The processed feature values sent to the model

class ModelInfo(BaseModel):
    """Response model for model info endpoint"""
    model_type: str  # Type of the ML model (e.g., "LogisticRegression")
    feature_names: List[str]  # Features expected by the model
    model_path: str  # Path where the model was loaded from