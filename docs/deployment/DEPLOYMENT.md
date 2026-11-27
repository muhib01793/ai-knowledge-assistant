# Production Deployment Guide

## 1. Full Stack with Docker Compose

To deploy all services simultaneously on a single VM or cloud server:

```bash
# Ensure .env is populated with production secrets and Google Gemini API key
docker compose up -d --build
```

This brings up:
- PostgreSQL with pgvector on port 5432
- Redis 7 on port 6379
- FastAPI AI service on port 8000
- NestJS API gateway on port 3001
- Next.js Web on port 3000

## 2. Distributed Cloud Deployment

- **Frontend (Next.js)**: Deploy on **Vercel** pointing to `frontend`. Configure environment variable `NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api`.
- **Backend (NestJS)**: Deploy on **Railway**, **Render**, or **AWS ECS**. Provide `DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, and `JWT_SECRET`.
- **AI Microservice (FastAPI)**: Deploy on **Railway**, **Google Cloud Run**, or **Render**. Provide `DATABASE_URL` and `GEMINI_API_KEY`.
- **Database (PostgreSQL + pgvector)**: Use **Supabase**, **Neon**, or **AWS RDS for PostgreSQL** (enable pgvector extension).
- **Cache (Redis)**: Use **Upstash Redis** or managed Redis on AWS ElastiCache.
