from fastapi import FastAPI
from pydantic import BaseModel, Field

class PatientInput(BaseModel):
    age: int = Field(..., ge=0, le=120)
    sexe: str = Field(...)
    temperature: float = Field(..., ge=35.0, le=42.0)
    tension_sys: int = Field(..., ge=60, le=250)
    toux: bool = Field(...)
    fatigue: bool = Field(...)
    maux_tete: bool = Field(...)
    region: str = Field(...)

class DiagnosticOutput(BaseModel):
    diagnostic: str
    probabilite: float
    confiance: str
    message: str
app = FastAPI(
    title="SenSante API",
    description="Assistant pre-diagnostic medical",
    version="0.2.0"
)
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
import joblib
import numpy as np

print("Chargement du modele...")
model = joblib.load("../models/model.pkl")
le_sexe = joblib.load("../models/encoder_sexe.pkl")
le_region = joblib.load("../models/encoder_region.pkl")
feature_cols = joblib.load("../models/feature_cols.pkl")

print("Modele charge")

@app.get("/health")
@app.post("/predict", response_model=DiagnosticOutput)
def predict(patient: PatientInput):

    try:
        sexe_enc = le_sexe.transform([patient.sexe])[0]
    except:
        return DiagnosticOutput(
            diagnostic="erreur",
            probabilite=0.0,
            confiance="aucune",
            message="Sexe invalide"
        )

    try:
        region_enc = le_region.transform([patient.region])[0]
    except:
        return DiagnosticOutput(
            diagnostic="erreur",
            probabilite=0.0,
            confiance="aucune",
            message="Region inconnue"
        )

    features = np.array([[
        patient.age,
        sexe_enc,
        patient.temperature,
        patient.tension_sys,
        int(patient.toux),
        int(patient.fatigue),
        int(patient.maux_tete),
        region_enc
    ]])

    diagnostic = model.predict(features)[0]
    proba = model.predict_proba(features)[0].max()

    if proba >= 0.7:
        confiance = "haute"
    elif proba >= 0.4:
        confiance = "moyenne"
    else:
        confiance = "faible"

    return DiagnosticOutput(
        diagnostic=diagnostic,
        probabilite=round(float(proba), 2),
        confiance=confiance,
        message="Consultez un medecin"
    )
def health_check():
    return {
        "status": "ok",
        "message": "SenSante API is running"
    }