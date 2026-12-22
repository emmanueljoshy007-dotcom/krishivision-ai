from typing import Optional

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile, status

from app.config import settings
from app.predictor import DiseasePredictor
from app.preprocessing import (
    assess_image_quality,
    load_and_validate_image,
    preprocess_for_efficientnet,
)
from app.schemas import HealthResponse, PredictionResponse

app = FastAPI(
    title="KrishiVision AI Prediction Service",
    description="Internal FastAPI service wrapping the EfficientNet-B0 crop disease detection model.",
    version="0.2.0",
)

predictor = DiseasePredictor()


def verify_api_key(x_api_key: Optional[str] = Header(default=None)) -> None:
    if not x_api_key or x_api_key != settings.ai_service_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing AI service API key.",
        )


@app.get("/ai/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(
        service="krishivision-ai-service",
        status="UP",
        modelLoaded=predictor.model_loaded,
        modelVersion=predictor.model_version,
        modelEvaluated=predictor.model_evaluated,
        supportedLabelsCount=len(predictor.labels),
        confidenceThreshold=settings.confidence_threshold,
    )


@app.post("/ai/predict", response_model=PredictionResponse, dependencies=[Depends(verify_api_key)])
async def predict(
    image: UploadFile = File(...),
    crop: Optional[str] = Form(default=None),
) -> PredictionResponse:
    raw_bytes = await image.read()
    pil_image = load_and_validate_image(
        raw_bytes=raw_bytes,
        content_type=image.content_type,
        max_size_mb=settings.max_image_size_mb,
        min_dimension=settings.min_image_dimension,
    )

    quality_ok, quality_message = assess_image_quality(pil_image)
    if not quality_ok:
        return PredictionResponse(
            status="LOW_QUALITY",
            crop=crop,
            isUncertain=True,
            message=quality_message,
            modelVersion=predictor.model_version,
        )

    batch = preprocess_for_efficientnet(pil_image)
    result = predictor.predict(batch, selected_crop=crop)
    if result.status == "MODEL_NOT_TRAINED":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=result.model_dump(),
        )
    return result
