# KrishiVision AI — Testing & Verification Report

## 1. Automated Unit & Integration Tests
| Suite | Command | Result | Coverage |
| --- | --- | --- | --- |
| Spring Boot Backend (`ApiIntegrationTest`, `HealthControllerTest`) | `mvn test -B` | **5/5 PASSED** (`BUILD SUCCESS`) | Health, seeded crops/diseases, symptom checker `GET`/`POST`, EN & ML assistant, JWT auth, Admin RBAC |
| Python AI Pipeline (`tests/test_pipeline.py`) | `python -m unittest tests/test_pipeline.py -v` | **3/3 PASSED** (0.98s) | SHA-256 deduplication, tiny-image rejection, group-aware split, brightness/blur quality check, MIME rejection, honest `MODEL_NOT_TRAINED` |
| React Web Build | `npm run build` | **PASSED** (`2090 modules`, 23.99s) | Production bundle compiled cleanly |
| React Native Mobile Check | Babel transform + `npx expo config` | **14/14 JS files OK**, SDK `52.0.0` valid | All screens, contexts & plugins |

## 2. Live End-to-End Integration Checks (through `127.0.0.1:5173` → `8080` → `8000`)
| Check | Result | Evidence |
| --- | --- | --- |
| `GET /api/health` | **PASS** | `status=UP`, `aiReachable=True`, `modelLoaded=False` |
| `GET /api/crops` & `GET /api/diseases` | **PASS** | `crops=3`, `diseases=9` |
| `GET /api/symptom-checker/options/1` & `POST /evaluate` | **PASS** | `chips=15`, `topMatch=Sigatoka Leaf Spot` |
| `POST /api/assistant/chat` (EN & ML) | **PASS** | `enFound=True`, `mlFound=True`, `mlLang=ml` |
| `POST /api/auth/register` (short password) | **PASS** | Rejected with `HTTP 400` + field message |
| `POST /api/auth/register` (valid farmer) | **PASS** | `role=FARMER`, HS256 JWT returned |
| `GET /api/admin/dashboard` (unauthenticated) | **PASS** | Blocked with `HTTP 403` |
| `POST /api/auth/login` (`ADMIN`) + Dashboard | **PASS** | `farmers=2`, `crops=3`, `diseases=9` |
| `POST /api/scans` (multipart upload of `symptom-example.jpg`) | **PASS** | `status=MODEL_NOT_TRAINED`, `severity=Severity assessment unavailable`, image served `HTTP 200` |
| `POST /api/diagnoses/{id}/feedback` + `GET /api/admin/feedback` | **PASS** | `feedbackSaved=True`, `adminQueueCount=1` |
| `POST /ai/predict` (missing `X-API-Key`) | **PASS** | Rejected with `HTTP 401` |

## 3. Known Bugs Found & Fixed During Testing
1. `GET /api/symptom-checker/**` was initially missing from `SecurityConfig.java`'s `permitAll()` list, causing `403 Forbidden` for guests — **fixed & regression-tested**.
2. `AuthPage.jsx` / `AuthScreen.js` hid backend field-level validation messages behind `"Validation failed"` — **fixed**.
3. `SymptomCheckerPage.jsx`'s one-click example button triggered a crop-change reset effect — **fixed** with `skipNextReset` ref.

## 4. Remaining Honest Gaps Before Final Field Deployment
- **AI Model Training:** `ai-service/data/raw/` currently contains `0` datasets. Place verified Banana, Coconut, and Black Pepper photos there and run `ml/prepare_dataset.py` → `ml/train.py` → `ml/evaluate.py` to produce real trained weights and confusion matrix metrics.
- **Mobile Physical Device Test:** All 14 JS files and Expo config are verified, but camera/gallery testing on a physical phone via Expo Go should be performed during project demo prep.
- **Production Database & Secrets:** Switch `SPRING_PROFILES_ACTIVE=mysql` and replace local dev `JWT_SECRET` / `AI_SERVICE_API_KEY` before deploying publicly.
