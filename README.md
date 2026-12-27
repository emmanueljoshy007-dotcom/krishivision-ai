# KrishiVision AI

**An Advanced AI-Powered Crop Disease Detection, Diagnosis and Treatment Recommendation System**  
*Final-Year B.Tech Information Technology Project — Initial Target Region: Kerala, India*

- **Live Website:** [https://krishivision-web.onrender.com](https://krishivision-web.onrender.com)
- **Live Backend Health:** [https://krishivision-backend-8q5c.onrender.com/api/health](https://krishivision-backend-8q5c.onrender.com/api/health)
- **Live AI Service Health:** [https://krishivision-ai-service.onrender.com/ai/health](https://krishivision-ai-service.onrender.com/ai/health)

---

## Supported Initial Crops
1. **Banana** (വാഴ)
2. **Coconut** (തെങ്ങ്)
3. **Black Pepper** (കുരുമുളക്)

## Supported Languages
- English (`en`)
- Malayalam (`ml` – മലയാളം)

---

## Architecture Overview

```
Farmer / Admin
     │
     ▼
React Web App (port 5173)  /  React Native Expo Mobile App
     │  (HTTP REST + JWT)
     ▼
Java Spring Boot REST API (port 8080)
     │  ├── Auth, Business Logic, H2 / MySQL Database
     │  ├── Verified Agricultural Knowledge Database
     │  └── Local / Cloud Image Storage
     ▼  (Internal HTTP REST + shared API key)
Python FastAPI AI Prediction Service (port 8000)
     │
     ▼
EfficientNet-B0 (TensorFlow / Keras Transfer Learning)
```

---

## Project Structure

| Directory | Description | Default Port |
| --- | --- | --- |
| `backend/` | Java Spring Boot REST API (Maven, JPA, Security, H2 / MySQL) | `8080` |
| `web/` | React.js + Vite + Tailwind CSS Web Application | `5173` |
| `mobile/` | React Native + Expo Mobile Application | Expo Dev Server (`8081`) |
| `ai-service/` | Python FastAPI AI Prediction Service + EfficientNet-B0 ML Pipeline | `8000` |
| `docs/` | Progress tracker, architecture notes, API & UML docs | — |
| `storage/` | Local development image upload folder (gitignored) | — |

---

## Quick Start (Phase 1)

See each component's `README.md` for details. Run each service in its **own terminal**:

### 1. Backend (Spring Boot)
```powershell
cd d:\KRISHIVISION\backend
mvn spring-boot:run
```
Health check: `http://localhost:8080/api/health`

### 2. AI Service (FastAPI)
```powershell
cd d:\KRISHIVISION\ai-service
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Health check: `http://127.0.0.1:8000/ai/health`  
API docs: `http://127.0.0.1:8000/docs`

### 3. Web Frontend (React + Vite)
```powershell
cd d:\KRISHIVISION\web
npm run dev
```
Open: `http://localhost:5173`

### 4. Mobile App (React Native + Expo)
```powershell
cd d:\KRISHIVISION\mobile
npx expo start
```

---

## Development Progress
Track phase-by-phase progress in [docs/PROGRESS.md](docs/PROGRESS.md).

## Disclaimer
KrishiVision AI provides informational crop disease guidance based on verified agricultural references. It is **not** a substitute for confirmation by qualified local agricultural officers (Krishi Bhavan / Kerala Agricultural University). Always consult an expert before applying chemical treatments.
