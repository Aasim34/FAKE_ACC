from .feature_engineering import build_feature_frame
from .service import get_model
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .schemas import PredictRequest, PredictResponse, ModelInfo
import pandas as pd

app = FastAPI(title="Spam Detector API", version="1.0.0")

# Allow local dev frontends
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost",
        "http://127.0.0.1",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/model/info", response_model=ModelInfo)
def model_info():
    model = get_model()
    expected = list(getattr(model, "feature_names_in_", []))
    return ModelInfo(
        model_type=type(model).__name__,
        feature_names=expected,
        model_path=model.__dict__.get("_loaded_from", "unknown")
    )

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    model = get_model()

    # Build engineered feature frame from incoming request
    df = build_feature_frame(pd.DataFrame([req.dict()]))

    # Align columns to what the model expects if available
    if hasattr(model, "feature_names_in_"):
        expected = list(model.feature_names_in_)
        df_aligned = df.reindex(columns=expected, fill_value=0)
    else:
        df_aligned = df
        expected = list(df.columns)

    pred = int(model.predict(df_aligned)[0])
    proba = model.predict_proba(df_aligned)[0]
    label = "Spammer" if pred == 1 else "Genuine"

    return PredictResponse(
        prediction=pred,
        label=label,
        probabilities={"genuine": float(proba[0]), "spammer": float(proba[1])},
        features_used=expected,
        aligned_row=df_aligned.iloc[0].to_dict(),
    )
