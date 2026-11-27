# Local Development Guide

## Environment Setup

1. **Copy configuration:**
   ```bash
   cp .env.example .env
   ```

2. **Start Docker infrastructure dependencies:**
   ```bash
   docker compose up -d postgres redis
   ```

3. **NestJS Prisma setup:**
   ```bash
   cd backend/api
   npm install
   npx prisma generate
   npx prisma migrate dev
   ```

4. **Python Virtual Environment:**
   ```bash
   cd backend/ai-service
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux/macOS:
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

5. **Next.js Web setup:**
   ```bash
   cd frontend
   npm install
   ```

## Development Commands

- Run API in watch mode: `npm --prefix backend/api run start:dev`
- Run AI Service in reload mode: `uvicorn app.main:app --reload --port 8000`
- Run Web in dev mode: `npm --prefix frontend run dev`
