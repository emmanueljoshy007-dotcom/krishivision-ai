# KrishiVision AI — System Architecture & UML Diagrams

> Final-Year B.Tech Information Technology Project Documentation

## 1. High-Level System Architecture

```mermaid
flowchart TD
    Farmer["Farmer / Agricultural Student"] --> Web["React Web App (Vite + Tailwind, :5173)"]
    Farmer --> Mobile["React Native Expo Mobile App"]
    Admin["Admin / Agricultural Expert"] --> Web

    Web -->|"REST API + JWT"| API["Spring Boot REST API (:8080)"]
    Mobile -->|"REST API + JWT"| API

    API --> Security["Spring Security + HS256 JWT + BCrypt"]
    API --> DB[("H2 Dev DB / MySQL Production")]
    API --> Storage[("Local / Cloud Image Storage")]
    API -->|"HTTP Multipart + X-API-Key"| AI["Python FastAPI AI Service (:8000)"]

    AI --> Quality["Image Validation & Quality Check (Brightness + Sharpness)"]
    Quality --> Model["EfficientNet-B0 (Transfer Learning + Fine-Tuning)"]
    Model --> Safety["Uncertainty Margin & Confidence Threshold Gate"]
```

---

## 2. Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| FARMER_PROFILES : "has"
    USERS ||--o{ SCANS : "uploads"
    USERS ||--o{ SCAN_FEEDBACK : "submits"
    CROPS ||--o{ DISEASES : "has"
    CROPS ||--o{ AGRICULTURAL_KNOWLEDGE : "referenced by"
    CROPS ||--o{ SCANS : "selected for"
    DISEASES ||--o{ TREATMENTS : "recommended"
    DISEASES ||--o{ DIAGNOSES : "mapped to"
    MODEL_VERSIONS ||--o{ DIAGNOSES : "produces"
    SCANS ||--o{ DIAGNOSES : "generates"
    SCANS ||--o{ FOLLOW_UPS : "tracked via"
    DIAGNOSES ||--o{ SCAN_FEEDBACK : "receives"

    USERS {
        bigint id PK
        string name
        string email UK
        string passwordHash
        string role
        timestamp createdAt
    }
    FARMER_PROFILES {
        bigint id PK
        bigint user_id FK
        string phone
        string location
        string preferredLanguage
        string farmInfo
    }
    CROPS {
        bigint id PK
        string name UK
        string localNameMl
        string scientificName
    }
    DISEASES {
        bigint id PK
        bigint crop_id FK
        string name
        string localNameMl
        string category
        string symptoms
        string symptomKeywords
        string referenceSource
    }
    TREATMENTS {
        bigint id PK
        bigint disease_id FK
        string title
        string treatmentType
        string guidance
        string referenceSource
    }
    SCANS {
        bigint id PK
        bigint user_id FK
        bigint crop_id FK
        string imageFilename
        string status
        timestamp createdAt
    }
    DIAGNOSES {
        bigint id PK
        bigint scan_id FK
        bigint disease_id FK
        bigint model_version_id FK
        double confidence
        string severity
        boolean uncertain
    }
    FOLLOW_UPS {
        bigint id PK
        bigint scan_id FK
        string imageFilename
        string observations
        string selfReportedStatus
    }
    SCAN_FEEDBACK {
        bigint id PK
        bigint diagnosis_id FK
        bigint user_id FK
        boolean helpful
        string comment
    }
```

---

## 3. Scan Upload & Diagnosis Sequence Diagram

```mermaid
sequenceDiagram
    actor Farmer
    participant Client as React Web / Expo Mobile
    participant Backend as Spring Boot API
    participant Storage as Image Storage
    participant AI as FastAPI AI Service
    participant DB as H2 / MySQL DB

    Farmer->>Client: Select crop & upload leaf photo
    Client->>Backend: POST /api/scans (multipart + JWT)
    Backend->>Storage: Validate MIME/size & save UUID image
    Backend->>AI: POST /ai/predict (image + crop + X-API-Key)
    alt Model not trained yet
        AI-->>Backend: 503 MODEL_NOT_TRAINED
        Backend->>DB: Save Scan & honest Diagnosis record
    else Model trained & loaded
        AI->>AI: Brightness/Blur check + EfficientNet-B0 inference
        AI-->>Backend: Prediction or UNCERTAIN (below threshold / margin)
        Backend->>DB: Save Scan, Diagnosis & link ModelVersion
    end
    Backend-->>Client: ScanDto with status, severity disclaimer & message
    Client-->>Farmer: Display report + Symptom Checker / Feedback buttons
```

---

## 4. Safety & AI Integrity Design Principles
1. **Never fabricate predictions:** Returns `MODEL_NOT_TRAINED` honestly until verified Kerala crop datasets are trained and evaluated.
2. **Confidence ≠ Severity:** Classification confidence is never converted into a fake severity grade; severity displays `"Severity assessment unavailable"` until a dedicated severity model exists.
3. **Uncertainty Gate:** Rejects dark/overexposed/blurry images (`LOW_QUALITY`), flags low confidence (`< 0.70`), and flags narrow top-1 vs top-2 margins (`< 0.15`) as `UNCERTAIN`.
4. **Grounded Recommendations:** The bilingual EN/ML assistant and treatment guide strictly retrieve verified database records (KAU / ICAR references) and avoid unsafe chemical dosages.
