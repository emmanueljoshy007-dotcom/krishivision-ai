# KrishiVision AI — Development Progress Checklist

> Last updated: Deployed live on Render, verified on Google Search Console, Android `.apk` built with Expo EAS

## Phase Roadmap

- [x] **Phase 1: Project Planning and Scaffolding** *(complete)*
- [x] **Phase 2: Backend and Database** *(complete — 13 JPA entities, persistent H2 / MySQL-ready, 10 Kerala crops, 23 diseases, 10 lifecycle templates, HS256 JWT + BCrypt + RBAC, 6/6 tests passing)*
- [~] **Phase 3: AI Dataset and Model** *(pipeline & unit tests ready; awaiting real datasets & training)*
  - [x] Leakage-safe dataset prep (`ml/prepare_dataset.py` — SHA-256 deduplication & farm/plant grouping)
  - [x] Two-stage EfficientNet-B0 transfer learning & fine-tuning script (`ml/train.py`)
  - [x] Held-out test evaluation script (`ml/evaluate.py` — precision, recall, F1, confusion matrix)
  - [x] FastAPI serving safety checks (MIME, size, resolution, brightness, Laplacian blur, ambiguity margin)
  - [x] Dataset guide (`ml/DATASET_GUIDE.md`) + automated unit tests (`tests/test_pipeline.py` — 3/3 passing)
  - [ ] Collect verified Kerala crop disease image datasets under `ai-service/data/raw/` and run actual training + evaluation
- [x] **Phase 4: Web Application** *(complete & live at `https://krishivision-web.onrender.com`)*
  - [x] Dashboard with custom visuals & annotated Sigatoka example figure
  - [x] Crop Scanner, Interactive Symptom Checker, Disease Guide (10 crops / 23 diseases), Farm Calendar
  - [x] Soil & Climate Crop Suitability Advisor (`/crop-advisor`)
  - [x] Multi-year Crop Lifecycle & Task Planner (`/lifecycle`, including 3-year Pineapple cycle)
  - [x] Bilingual EN/ML Retrieval Assistant (with browser voice input), Scan History & Follow-ups
  - [x] Farmer-only `/login` + dedicated restricted `/admin` portal (Recharts + live CRUD + expert review queue)
- [x] **Phase 5: Mobile Application** *(complete — Expo SDK 52, Android `.apk` built)*
  - [x] Branded first-launch Register / Sign In portal (farmer-only, pre-warm backend, 90s timeout)
  - [x] Home, Profile, Camera/Gallery Scanner (native `fetch()` upload), Symptom Checker, Disease Guide, Bilingual Assistant, Crop Advisor, Lifecycle Planner, History
  - [x] Custom app icon (`mobile/assets/icon.png`), `eas.json` APK config, bumped to `v0.2.0` (`versionCode: 2`)
  - [x] All 16/16 JS files syntax-checked via Babel
- [x] **Phase 6: AI Assistant & Advanced Features** *(complete)*
- [x] **Phase 7: Testing and Verification** *(complete — Backend 6/6, AI pipeline 3/3, Web build, Mobile Babel 16/16, live Render checks)*
- [x] **Phase 8: Deployment, SEO & Documentation** *(complete)*
  - [x] Live Render deployment (`web`, `backend-8q5c`, `ai-service`) via `render.yaml` & Dockerfiles
  - [x] UptimeRobot monitoring configured + manual GitHub Actions wake workflow
  - [x] Google Search Console verified + `/sitemap.xml` `Success` (`8` discovered pages) + `/robots.txt` blocking `/admin`
  - [x] Complete docs: `ARCHITECTURE.md`, `API_REFERENCE.md`, `TESTING_REPORT.md`, `DEPLOYMENT_GUIDE.md`, `VIVA_AND_DEMO_GUIDE.md`

## Honest Remaining Optional Improvements
- **Real AI Model Training:** Drop verified Banana / Coconut / Black Pepper / Pineapple datasets into `ai-service/data/raw/` and run `prepare_dataset.py` → `train.py` → `evaluate.py`.
- **Permanent Cloud MySQL DB:** Switch `SPRING_PROFILES_ACTIVE=mysql` on Render so user accounts & uploads persist across container redeploys.
- **Production Secrets:** Set private `APP_ADMIN_EMAIL` / `APP_ADMIN_PASSWORD` in Render Environment Variables if not already set.
- **Mobile `v0.2.0` Rebuild / EAS Update:** Run one more `eas build --platform android --profile preview` to pick up the 7 latest mobile fixes (native `fetch()` uploads, logout nav fix, 90s timeout, pre-warm).
