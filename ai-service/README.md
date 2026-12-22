# KrishiVision AI — Python FastAPI AI Service

Serves the EfficientNet-B0 crop disease detection model over HTTP REST APIs for internal use by the Spring Boot backend.

## Setup (Virtual Environment)
```powershell
cd d:\KRISHIVISION\ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run Locally
```powershell
cd d:\KRISHIVISION\ai-service
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Health check: `GET http://127.0.0.1:8000/ai/health`
- Interactive docs: `http://127.0.0.1:8000/docs`
- Prediction endpoint (requires `X-API-Key` header): `POST http://127.0.0.1:8000/ai/predict`

## Model Status (Phase 1)
No trained model is bundled yet. Until a validated EfficientNet-B0 model is trained in **Phase 3**, `/ai/health` reports `modelLoaded: false` and `/ai/predict` safely refuses to fabricate predictions.
