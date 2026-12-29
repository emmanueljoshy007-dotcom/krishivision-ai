# KrishiVision AI — REST API Reference

Base URL (Dev): `http://localhost:8080`  
AI Service URL (Internal): `http://127.0.0.1:8000` (protected by `X-API-Key`)

## 1. System & Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Backend health + live FastAPI reachability status |
| `GET` | `/ai/health` | Public | AI service status, `modelLoaded`, `modelVersion`, `modelEvaluated` |

## 2. Authentication & Profile
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new `FARMER` account (BCrypt password, returns JWT) |
| `POST` | `/api/auth/login` | Public | Login with email & password (returns HS256 JWT) |
| `GET` | `/api/profile` | JWT | Get authenticated user's profile |
| `PUT` | `/api/profile` | JWT | Update name, phone, location, preferred language, farm info |

## 3. Crops, Diseases, Treatments & Knowledge
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/crops` | Public | List all crops with disease counts |
| `GET` | `/api/crops/{id}` | Public | Get crop details |
| `GET` | `/api/crops/{id}/diseases` | Public | List diseases for a crop |
| `GET` | `/api/diseases?q=` | Public | Search/list all diseases & treatments |
| `GET` | `/api/diseases/{id}` | Public | Get single disease profile |
| `GET` | `/api/diseases/{id}/treatments` | Public | List treatments for a disease |
| `GET` | `/api/knowledge?cropId=&topic=` | Public | Filter Kerala farming calendar & care knowledge |

## 4. Symptom Checker & Bilingual AI Assistant
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/symptom-checker/options/{cropId}` | Public | List available symptom chips for a crop |
| `POST` | `/api/symptom-checker/evaluate` | Public | Rank preliminary matching diseases `{ cropId, symptoms }` |
| `POST` | `/api/assistant/chat` | Public | Retrieval-based EN/ML assistant `{ question, language }` |

## 5. Scans, Follow-ups & Feedback
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/scans` | JWT | Multipart upload (`image`, `cropId`, `notes`); stores image & queries AI service |
| `GET` | `/api/scans/history` | JWT | List authenticated farmer's scan history |
| `GET` | `/api/scans/{id}` | JWT | Get single scan (owner or `ADMIN`) |
| `GET` | `/api/diagnoses/{id}` | JWT | Get diagnosis report details |
| `GET` | `/api/diagnoses/{id}/treatments` | JWT | Get treatments linked to diagnosis |
| `POST` | `/api/diagnoses/{id}/feedback` | JWT | Submit farmer feedback `{ helpful, comment }` |
| `POST` | `/api/followups` | JWT | Multipart follow-up (`scanId`, `observations`, `selfReportedStatus`, optional `image`) |
| `GET` | `/api/scans/{id}/followups` | JWT | List follow-up records for a scan |
| `GET` | `/api/uploads/{filename}` | Public | Serve uploaded crop photograph |

## 6. Administration (`ROLE_ADMIN` required)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/dashboard` | `ADMIN` | KPIs + chart distributions (`diseasesByCrop`, `diseasesByCategory`, `scansByCrop`) |
| `GET` | `/api/admin/farmers` | `ADMIN` | List registered farmers |
| `GET` | `/api/admin/scans` | `ADMIN` | List all uploaded scans |
| `GET` | `/api/admin/feedback` | `ADMIN` | Expert review & farmer feedback queue |
| `POST` | `/api/admin/crops` | `ADMIN` | Add a new crop |
| `POST` | `/api/admin/diseases` | `ADMIN` | Add a new disease entry |
| `PUT` | `/api/admin/diseases/{id}` | `ADMIN` | Update an existing disease entry |
| `POST` | `/api/admin/treatments` | `ADMIN` | Add a verified treatment/management entry |

## 7. Soil & Climate Crop Suitability Advisor
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/advisor/crop-suitability` | Public | Rule-based scoring of 10 Kerala crops from `{ ph, temperatureC, rainfallMm, humidityPct, soilType, nitrogenLevel, phosphorusLevel, potassiumLevel }` |

## 8. Crop Lifecycle & Task Planner
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/lifecycle/templates` | Public | List all 10 Kerala crop lifecycle templates (incl. 36-mo Pineapple plant + ratoon cycle) |
| `POST` | `/api/lifecycle/preview` | Public | Preview dated stages `{ templateKey, plantingDate }` |
| `POST` | `/api/lifecycle/plans` | JWT | Save a crop lifecycle plan & generated dated tasks permanently |
| `GET` | `/api/lifecycle/plans` | JWT | List authenticated farmer's saved crop plans & progress |
| `PATCH` | `/api/lifecycle/tasks/{taskId}/toggle` | JWT | Toggle task completion status |
| `DELETE` | `/api/lifecycle/plans/{planId}` | JWT | Delete own crop plan & tasks |

## 9. Internal AI Service
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/ai/predict` | `X-API-Key` | Validates image, checks brightness/blur, runs EfficientNet-B0 or returns `503 MODEL_NOT_TRAINED` |
