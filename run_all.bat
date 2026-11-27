@echo off
title AI Knowledge Assistant - All Services
echo ========================================================
echo   Starting AI Knowledge Assistant Full Stack
echo ========================================================
echo.

echo [1/3] Starting Python AI Service (Port 8000)...
start "1 - Python AI Service" cmd /k "cd /d "%~dp0backend\ai-service" && venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"

timeout /t 2 /nobreak >nul

echo [2/3] Starting NestJS Backend API (Port 3001)...
start "2 - NestJS Backend" cmd /k "cd /d "%~dp0backend\api" && npm run start:dev"

timeout /t 2 /nobreak >nul

echo [3/3] Starting Next.js Frontend (Port 3000)...
start "3 - Next.js Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================================
echo All 3 services are launching in separate windows!
echo - AI Service: http://localhost:8000/docs
echo - Backend API: http://localhost:3001/api/docs
echo - Frontend Web: http://localhost:3000
echo ========================================================
pause
