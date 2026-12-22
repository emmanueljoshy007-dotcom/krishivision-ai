# KrishiVision AI — Public Website Deployment Guide

This guide walks you step-by-step through taking **KrishiVision AI** from `localhost` to a live public **HTTPS** website (`https://...`) so anyone can open it, register, log in, and save data.

---

## Option A — Easiest Cloud Deploy (GitHub + Render / Vercel)

### Step 1: Push Your Code to GitHub
Create a new empty repository on [https://github.com/new](https://github.com/new) named `krishivision-ai`, then run in PowerShell:

```powershell
cd d:\KRISHIVISION
git init
git add .
git commit -m "KrishiVision AI - ready for deployment"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/krishivision-ai.git
git push -u origin main
```

*(Sensitive `.env` files, `node_modules/`, `target/`, `.venv/`, and local DB files are already excluded by `.gitignore`.)*

### Step 2: Deploy Backend + AI Service + Web on Render (One Blueprint)
1. Go to [https://dashboard.render.com/blueprints](https://dashboard.render.com/blueprints) and sign in with GitHub.
2. Click **New Blueprint Instance** and select your `krishivision-ai` repository.
3. Render automatically reads [render.yaml](../render.yaml) and creates all 3 services:
   - `krishivision-ai-service` (Python FastAPI via Docker)
   - `krishivision-backend` (Java Spring Boot via Docker)
   - `krishivision-web` (React Vite Static Site)
4. After Render gives you the 3 live HTTPS URLs, double-check these **3 environment variables**:
   - On **`krishivision-backend`**:
     - `AI_SERVICE_BASE_URL` = exact URL of `krishivision-ai-service` (e.g. `https://krishivision-ai-service.onrender.com`)
     - `CORS_ALLOWED_ORIGINS` = exact URL of your frontend (e.g. `https://krishivision-web.onrender.com`)
   - On **`krishivision-web`**:
     - `VITE_API_BASE_URL` = exact URL of `krishivision-backend` (e.g. `https://krishivision-backend.onrender.com`) → then trigger a rebuild!

### Optional: Host Frontend on Vercel Instead
If you prefer a faster CDN URL like `https://krishivision-ai.vercel.app`:
1. Import your GitHub repo on [https://vercel.com/new](https://vercel.com/new).
2. Set **Root Directory** to `web` (Vercel automatically reads `web/vercel.json` so refreshing any route works!).
3. Add Environment Variable `VITE_API_BASE_URL=https://krishivision-backend.onrender.com`.
4. Add your Vercel URL to `CORS_ALLOWED_ORIGINS` on Render.

---

## Important Note About Permanent Data on Free Cloud Hosting
- On **free-tier ephemeral containers** (like Render Free), local files (`backend/data/krishivision.mv.db` and `storage/`) **reset whenever the container restarts or redeploys**.
- For permanent production accounts & scans in the cloud:
  1. Create a free managed **MySQL** database (e.g. Aiven / TiDB / Railway MySQL).
  2. Set these env vars on `krishivision-backend`:
     - `SPRING_PROFILES_ACTIVE=mysql`
     - `MYSQL_URL=jdbc:mysql://<HOST>:<PORT>/<DB>?useSSL=true&serverTimezone=Asia/Kolkata`
     - `MYSQL_USERNAME=<USER>`
     - `MYSQL_PASSWORD=<PASSWORD>`
     - Change `hibernate.ddl-auto` to `update` on first deploy if the MySQL database is empty.
  3. Attach a **Render Persistent Disk** at `/app/storage` (or integrate S3/Cloudinary) to keep uploaded leaf photographs permanently.

---

## Option B — Self-Hosted VPS (Docker Compose)
On any Ubuntu/Linux server with Docker installed:
```bash
git clone https://github.com/<YOUR_GITHUB_USERNAME>/krishivision-ai.git
cd krishivision-ai
export JWT_SECRET="replace-with-a-long-random-64-char-secret"
export AI_SERVICE_API_KEY="replace-with-a-strong-random-key"
export CORS_ALLOWED_ORIGINS="https://yourdomain.com"
docker compose up --build -d
```
Put Nginx or Caddy in front with automatic Let's Encrypt HTTPS, and serve `web/dist/` from the same domain.

---

## Connecting the Mobile App to Your Live Website
Update `mobile/.env` to point at your deployed backend HTTPS URL:
```env
EXPO_PUBLIC_API_BASE_URL=https://krishivision-backend.onrender.com
```
