# KrishiVision AI — Development Progress Checklist

> Last updated: Phase 1 (Project Planning & Scaffolding)

## Phase Roadmap

- [x] **Phase 1: Project Planning and Scaffolding** *(complete)*
  - [x] Inspect workspace and installed toolchains
  - [x] Create monorepo structure, `.gitignore`, root `README.md`
  - [x] Scaffold Spring Boot backend (`backend/`) — verified with `mvn test` (`BUILD SUCCESS`)
  - [x] Scaffold React + Vite + Tailwind CSS web frontend (`web/`) — verified with `npm run build`
  - [x] Scaffold React Native + Expo mobile app (`mobile/`) — verified with `npm install` + `expo config`
  - [x] Scaffold Python FastAPI AI service (`ai-service/`) — verified live on port `8000` (`/ai/health` 200, `/ai/predict` 401 without API key)
  - [x] Verify all four services build/start independently

- [x] **Phase 2: Backend and Database** *(complete)*
  - [x] 11 JPA entities (User, FarmerProfile, Crop, Disease, Scan, Diagnosis, Treatment, ScanFeedback, FollowUp, AgriculturalKnowledge, ModelVersion)
  - [x] Repositories, DTOs, Services, Controllers, Exception Handling
  - [x] H2 dev configuration + MySQL-ready profile
  - [x] Seed data for Banana, Coconut, Black Pepper & verified treatments + Kerala calendar
  - [x] JWT Authentication (HS256) + BCrypt + Role-Based Access Control (FARMER, ADMIN)
  - [x] API verification tests (5/5 passing)

- [~] **Phase 3: AI Dataset and Model** *(pipeline ready; awaiting real datasets & training)*
  - [x] Inspect workspace data folders (`data/raw/` empty) & verify PyPI ML wheels (`tensorflow 2.22.0`, `scikit-learn 1.10.0`, `opencv-python-headless 5.1.0.95` available for Python 3.14)
  - [x] Leakage-safe dataset preparation script (`ml/prepare_dataset.py`) with SHA-256 deduplication & farm/plant grouping
  - [x] EfficientNet-B0 two-stage transfer learning & fine-tuning script (`ml/train.py`)
  - [x] Held-out test evaluation script (`ml/evaluate.py`: accuracy, precision, recall, F1, confusion matrix, threshold coverage)
  - [x] Safe prediction CLI (`ml/predict_cli.py`), blur/brightness quality checks & ambiguity margin in FastAPI service
  - [x] Dataset sourcing & training guide (`ml/DATASET_GUIDE.md`) + automated unit tests (`tests/test_pipeline.py`)
  - [ ] Add verified Banana, Coconut & Black Pepper datasets under `ai-service/data/raw/` and run actual training + evaluation

- [x] **Phase 4: Web Application** *(complete)*
  - [x] Farmer Dashboard ("SCAN YOUR CROP"), Auth & Profile
  - [x] AI Crop Scanner (upload, camera capture, validation, honest AI status)
  - [x] Interactive Symptom Checker & Disease Guide (9 Kerala diseases, EN/ML)
  - [x] Kerala Farming Calendar, Bilingual AI Assistant (with voice input) & Scan History / Follow-ups
  - [x] Admin Console with Recharts analytics & live Disease/Treatment CRUD

- [x] **Phase 5: Mobile Application** *(complete — Expo SDK 52)*
  - [x] Auth (Login/Register + demo fill), Farmer Home, Profile + configurable LAN Server URL
  - [x] Camera & Gallery Scanner (`expo-image-picker`) connected to `POST /api/scans`
  - [x] Symptom Checker, Searchable Disease Guide, Bilingual AI Assistant & Pull-to-refresh Scan History
  - [x] Syntax-checked with Babel & verified `expo config`

- [x] **Phase 6: AI Assistant and Advanced Features** *(complete)*
  - [x] Bilingual English / Malayalam UI & retrieval-based assistant (with browser voice input)
  - [x] Farmer diagnosis feedback UI (`POST /api/diagnoses/{id}/feedback`)
  - [x] Admin expert review & feedback queue (`GET /api/admin/feedback`)
  - [x] Custom visual assets (Kerala farm hero, crop cards, annotated Sigatoka example figure)

- [x] **Phase 7: Testing and Verification** *(complete)*
  - [x] Backend unit/integration tests (`mvn test -B` — 5/5 passing)
  - [x] AI pipeline tests (`test_pipeline.py` — 3/3 passing)
  - [x] Live 11-point End-to-End verification across `5173 → 8080 → 8000` (11/11 passing)
  - [x] Web production build (`npm run build`) & Mobile Babel/Expo config checks

- [x] **Phase 8: Final Deployment and Documentation** *(complete)*
  - [x] [ARCHITECTURE.md](ARCHITECTURE.md) (System Architecture, ER Diagram, Scan Sequence Diagram in Mermaid)
  - [x] [API_REFERENCE.md](API_REFERENCE.md) (complete REST & AI endpoint reference)
  - [x] [TESTING_REPORT.md](TESTING_REPORT.md) (honest verified test report + remaining gaps)
  - [x] [DATASET_GUIDE.md](../ai-service/ml/DATASET_GUIDE.md) (dataset sourcing & training instructions)
  - [x] [VIVA_AND_DEMO_GUIDE.md](VIVA_AND_DEMO_GUIDE.md) & [start-all.ps1](../start-all.ps1) (one-click demo launcher & viva Q&A)

## Environment Notes Discovered in Phase 1
- **OS:** Windows 10/11 (PowerShell 5.1)
- **Java:** JDK 26.0.1 (`C:\Program Files\Java\jdk-26.0.1`) — only JDK installed locally.
- **Maven:** Apache Maven 3.9.9
- **Node.js / npm:** v24.14.1 / 11.11.0
- **Python:** 3.14.3 (`C:\Program Files\Python314\python.exe`) — note that TensorFlow wheels should be checked carefully against Python 3.14; Python 3.11/3.12 may be needed specifically for training if TF 3.14 wheels are unavailable.
