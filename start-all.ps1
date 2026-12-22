# KrishiVision AI — One-Click Development Launcher (Windows PowerShell)
# Opens FastAPI AI Service (:8000), Spring Boot Backend (:8080), and React Web (:5173)
# in separate terminal windows.

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting KrishiVision AI services from $Root..." -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\ai-service'; .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\backend'; mvn spring-boot:run"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\web'; npm run dev -- --host 127.0.0.1 --port 5173"

Write-Host ""
Write-Host "Launched 3 terminals:" -ForegroundColor Cyan
Write-Host "  - Web App:        http://127.0.0.1:5173"
Write-Host "  - Spring Backend: http://127.0.0.1:8080/api/health"
Write-Host "  - H2 Console:     http://127.0.0.1:8080/h2-console"
Write-Host "  - AI Swagger:     http://127.0.0.1:8000/docs"
Write-Host ""
Write-Host "To start the Mobile App separately:" -ForegroundColor Yellow
Write-Host "  cd '$Root\mobile'; npx expo start"
