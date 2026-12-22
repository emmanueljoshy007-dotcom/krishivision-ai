# KrishiVision AI — Demo Script & B.Tech Viva Q&A Guide

## 1. 5-Minute Live Evaluation Demo Order
1. **Start everything:** Run `.\start-all.ps1` from `d:\KRISHIVISION`.
2. **Dashboard** (`http://127.0.0.1:5173`): Show the Kerala farm hero, live DB counts (`3` crops, `9` diseases, `7` guides), the annotated Banana Sigatoka figure, and green `Online` badges for both Spring Boot & FastAPI.
3. **Bilingual Toggle:** Click `മലയാളം` to demonstrate English ↔ Malayalam support across navigation, cards, symptom guide, and assistant.
4. **Symptom Checker:** Click **"Try This Banana Example"** → show instant matching to *Sigatoka Leaf Spot* with causes, prevention, and KAU/ICAR guidance.
5. **Disease Guide:** Open *Black Pepper → Quick Wilt (Foot Rot)* to show bilingual symptoms and verified non-hazardous treatments.
6. **AI Assistant:** Click the Malayalam pepper question (or test browser mic button) and show cited database sources.
7. **Farmer Login & Scan:** Sign in as `farmer@krishivision.local` / `Farmer@123`, upload `web/public/images/symptom-example.jpg` on **Crop Scanner**, show the honest `MODEL_NOT_TRAINED` status + **Flag for Review** feedback button.
8. **Scan History & Follow-up:** Open `/history`, add a follow-up observation & photo to show side-by-side comparison.
9. **Admin Console:** Sign in as `admin@krishivision.local` / `Admin@123`, show Recharts analytics, **Farmer Feedback & Expert Review Queue**, and add a sample disease live.

## 2. Likely Viva Questions & Strong Answers
- **Q: Why separate Spring Boot and FastAPI instead of putting everything in one app?**  
  *A:* Clean separation of concerns — Spring Boot handles authentication, relational data, security, and business logic; FastAPI isolates Python/TensorFlow ML inference so each service scales and deploys independently behind an `X-API-Key`.
- **Q: Why EfficientNet-B0 with transfer learning?**  
  *A:* EfficientNet-B0 balances accuracy with small parameter count (ideal for mobile/CPU agricultural apps). Two-stage transfer learning (frozen head → partial top-layer fine-tuning with BatchNorm frozen) works well on smaller domain datasets.
- **Q: How do you prevent data leakage in training?**  
  *A:* `ml/prepare_dataset.py` removes exact SHA-256 duplicates across folders and uses group-aware splitting (`<farm_plant>__<img.jpg>`) so photos of the same plant never appear in both train and test splits.
- **Q: Why isn't severity calculated from model confidence?**  
  *A:* Classification confidence only measures how strongly the model prefers one class label — a high-confidence image can still be mild disease. Severity requires a separate annotated severity dataset/model.
- **Q: How do you avoid AI hallucinations in treatment advice?**  
  *A:* Both the diagnosis report and bilingual assistant use **retrieval-based grounding** from curated KAU/ICAR database entries and never invent pesticide dosages or chemical mixtures.
- **Q: How do you migrate from H2 to MySQL later?**  
  *A:* `application-mysql.yml` and the MySQL JDBC driver are already configured. Set `SPRING_PROFILES_ACTIVE=mysql` and provide `MYSQL_URL`, `MYSQL_USERNAME`, and `MYSQL_PASSWORD`.
