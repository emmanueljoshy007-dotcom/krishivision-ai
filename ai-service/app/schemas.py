from typing import Dict, List, Optional
from pydantic import BaseModel


class HealthResponse(BaseModel):
    service: str
    status: str
    modelLoaded: bool
    modelVersion: str
    modelEvaluated: bool = False
    supportedLabelsCount: int
    confidenceThreshold: float


class PredictionCandidate(BaseModel):
    label: str
    crop: str
    disease: str
    probability: float


class PredictionResponse(BaseModel):
    status: str  # PREDICTED | UNCERTAIN | MODEL_NOT_TRAINED | LOW_QUALITY
    crop: Optional[str] = None
    disease: Optional[str] = None
    confidence: Optional[float] = None
    severity: str = "Severity assessment unavailable"
    isUncertain: bool = True
    message: str
    modelVersion: str
    candidates: List[PredictionCandidate] = []
    classProbabilities: Dict[str, float] = {}
