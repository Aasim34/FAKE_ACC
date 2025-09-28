# Backend for Figma Frontend: Instagram Spam Detector API

This FastAPI service exposes a /predict endpoint to classify profiles as Genuine or Spammer.
It loads the trained scikit-learn model saved at D:\fake\data\logistic_regression_spam_model.pkl and
uses the same feature engineering as your Django app.

Endpoints
- GET /health – liveness probe
- GET /model/info – basic model info and expected feature columns
- POST /predict – returns prediction and probabilities

Run locally
- Ensure your Python has fastapi and uvicorn:
  D:\fake\.venv\Scripts\python.exe -m pip install fastapi uvicorn

- Start the server (port 8001):
  # PowerShell
  ./start.ps1

  # CMD
  start.bat

Request payload (JSON)
{
  "profile_picture": true,
  "username": "sarah_jones",
  "full_name": "Sarah Jones",
  "description": "Photographer in NYC",
  "has_external_url": true,
  "private_account": false,
  "number_of_posts": 247,
  "number_of_followers": 1285,
  "number_of_follows": 456
}

Response (JSON)
{
  "prediction": 0,
  "label": "Genuine",
  "probabilities": {"genuine": 0.98, "spammer": 0.02},
  "features_used": ["profile pic", "nums/length username", ...],
  "aligned_row": {"profile pic": 1, ...}
}
