# KrishiVision AI — Web Frontend (React + Vite + Tailwind CSS)

## Run Locally
```powershell
cd d:\KRISHIVISION\web
npm install
npm run dev
```

Open `http://localhost:5173`.

## API Proxy
During development, Vite proxies `/api/*` requests to `http://localhost:8080` (Spring Boot backend). Override with `VITE_API_BASE_URL` in `.env` when deploying.
