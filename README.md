# KrishiVision AI

**An Advanced AI-Powered Crop Disease Detection, Diagnosis, Soil Suitability & Lifecycle Management Platform**  
*Final-Year B.Tech Information Technology Project — Target Region: Kerala, India*

---

## Live Links
- **Public Website (Farmers):** [https://krishivision-web.onrender.com](https://krishivision-web.onrender.com)
- **Private Admin Portal:** [https://krishivision-web.onrender.com/admin](https://krishivision-web.onrender.com/admin) *(restricted to `ROLE_ADMIN`)*
- **Live Backend Health:** [https://krishivision-backend-8q5c.onrender.com/api/health](https://krishivision-backend-8q5c.onrender.com/api/health)
- **Live AI Service Health:** [https://krishivision-ai-service.onrender.com/ai/health](https://krishivision-ai-service.onrender.com/ai/health)

---

## Supported Kerala Crops (10 Crops • 23 Verified Diseases • 10 Lifecycle Plans)
1. **Banana** (`വാഴ`) — 3 diseases + 12-month lifecycle
2. **Coconut** (`തെങ്ങ്`) — 3 diseases + 36-month lifecycle
3. **Black Pepper** (`കുരുമുളക്`) — 3 diseases + 36-month lifecycle
4. **Pineapple** (`കൈതച്ചക്ക`) — 2 diseases + **36-month plant & ratoon lifecycle**
5. **Ginger** (`ഇഞ്ചി`) — 2 diseases + 8-month lifecycle
6. **Turmeric** (`മഞ്ഞൾ`) — 2 diseases + 9-month lifecycle
7. **Rice (Paddy)** (`നെല്ല്`) — 2 diseases + 4-month lifecycle
8. **Cardamom** (`ഏലം`) — 2 diseases + 36-month lifecycle
9. **Rubber** (`റബ്ബർ`) — 2 diseases + 36-month lifecycle
10. **Tapioca (Cassava)** (`മരച്ചീനി / കപ്പ`) — 2 diseases + 10-month lifecycle

## Key Features
- **Bilingual UI:** English (`en`) & Malayalam (`ml` – മലയാളം)
- **AI Crop Scanner:** Image upload & camera capture with format/size/brightness/blur checks and honest uncertainty handling *(EfficientNet-B0 training pipeline ready in `ai-service/ml/`)*
- **Interactive Symptom Checker:** Rule-based matching across all 10 crops with annotated visual examples
- **Soil & Climate Crop Suitability Advisor:** Transparent scoring from soil pH, temperature, rainfall, humidity, soil type & NPK levels
- **Crop Lifecycle & Task Planner:** Dated multi-year schedules (nutrition, irrigation, flowering/growth regulation cues, pest monitoring, harvest & ratoon) with persistent progress tracking
- **Disease Guide & Kerala Farm Calendar:** Verified KAU / ICAR / Spices Board / Rubber Board / ICAR-CTCRI references
- **Bilingual Retrieval-Based AI Assistant:** English & Malayalam Q&A with browser voice input & source citations
- **Auth, History, Follow-ups & Admin Console:** BCrypt + HS256 JWT, scan follow-up comparison, farmer feedback loop, Recharts analytics, live disease/treatment CRUD, and dedicated `/admin` portal
- **Real Mobile App (React Native + Expo SDK 52):** Feature-parity Android app with custom icon & EAS `.apk` build config

---

## Architecture Overview

```text
Farmer / Admin
     │
     ▼
React Web App (Vercel / Render Static)  /  React Native Expo Mobile App (Android .apk)
     │  (HTTPS REST + HS256 JWT)
     ▼
Java Spring Boot 3.5 REST API (Docker on Render, port 8080)
     │  ├── Auth, RBAC, 13 JPA Entities, H2 (persistent dev) / MySQL-ready
     │  ├── Verified Agricultural Knowledge, Soil Advisor & Lifecycle Engine
     │  └── Local / Cloud Image Storage
     ▼  (Internal HTTPS REST + X-API-Key)
Python FastAPI AI Prediction Service (Docker on Render, port 8000)
     │
     ▼
EfficientNet-B0 Pipeline (TensorFlow / Keras Transfer Learning & Evaluation)
```

---

## Project Structure

| Directory | Description |
| --- | --- |
| `backend/` | Java Spring Boot 3.5 REST API (Maven, 13 JPA entities, Security, H2 / MySQL, Dockerfile) |
| `web/` | React 18 + Vite 6 + Tailwind CSS v4 Web App (`robots.txt`, `sitemap.xml`, `vercel.json`) |
| `mobile/` | React Native + Expo SDK 52 Android App (`eas.json`, custom `assets/icon.png`) |
| `ai-service/` | Python FastAPI AI Service + leakage-safe EfficientNet-B0 ML pipeline (`ml/`, `tests/`, Dockerfile) |
| `docs/` | Architecture/UML, API Reference, Testing Report, Deployment Guide, Viva Guide & Progress Tracker |
| `render.yaml` | One-click Render Blueprint deployment config |
| `docker-compose.yml` | Self-hosted VPS deployment option |
| `start-all.ps1` | One-click Windows PowerShell local launcher |

---

## Run Locally (Windows)
Run the one-click launcher:
```powershell
.\start-all.ps1
```
Or run services individually (see `backend/README.md`, `web/README.md`, `mobile/README.md`, and `ai-service/README.md`).

---

## Documentation
- [Architecture & UML Diagrams](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API_REFERENCE.md)
- [Testing & Verification Report](docs/TESTING_REPORT.md)
- [Deployment Guide (Render / Vercel / VPS / MySQL)](docs/DEPLOYMENT_GUIDE.md)
- [Dataset & EfficientNet-B0 Training Guide](ai-service/ml/DATASET_GUIDE.md)
- [Viva & Demo Guide](docs/VIVA_AND_DEMO_GUIDE.md)
- [Development Progress Tracker](docs/PROGRESS.md)

## Disclaimer
KrishiVision AI provides informational crop disease and agronomic guidance based on published references (KAU, ICAR, Spices Board, Rubber Board). It is **not** a substitute for confirmation by qualified local agricultural officers (Krishi Bhavan). Always consult an expert before applying chemical treatments or growth regulators.
