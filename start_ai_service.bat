@echo off
cd /d "%~dp0backend\ai-service"
echo Starting Python AI RAG Service on port 8000...
"D:\USTB\venv\Scripts\python.exe" -m uvicorn app.main:app --reload --port 8000
