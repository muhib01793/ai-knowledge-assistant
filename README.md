# AI Knowledge Assistant — Enterprise RAG Platform

> Production-grade, full-stack Retrieval-Augmented Generation (RAG) knowledge management platform powered by **Google Gemini**, **PostgreSQL with pgvector**, **NestJS**, **FastAPI**, and **Next.js 14**.

[![CI Pipeline](https://github.com/enterprise/ai-knowledge-assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/enterprise/ai-knowledge-assistant/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 1. Project Overview

The **AI Knowledge Assistant** is an enterprise-grade platform enabling organizations and users to upload documents (PDF, TXT), parse and split them into sentence-bounded semantic chunks, compute vector embeddings, and engage in multi-turn conversational AI sessions where answers are strictly grounded in document content with citations.

### Key Capabilities
- **Strict RAG Grounding**: The AI answers exclusively from the user's uploaded documents. If the requested information is absent, it explicitly states insufficient context rather than hallucinating.
- **Source Transparency**: Each answer provides source cards displaying original document names, page numbers, similarity match percentages, and context excerpts.
- **Streaming Responses**: Real-time token streaming via Server-Sent Events (SSE).
- **Tenant Security & Isolation**: Role-Based Access Control (RBAC), JWT token rotation, and vector retrieval strictly filtered by user identity.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, React Dropzone, TanStack Query |
| **Main Backend** | Node.js, TypeScript, NestJS, Prisma ORM, BullMQ, Passport JWT, Swagger / OpenAPI |
| **AI Service** | Python 3.11, FastAPI, Google Gemini API (`gemini-1.5-flash`), Gemini Embeddings (`text-embedding-004`) |
| **Database & Vectors** | PostgreSQL 16 + pgvector extension (768 dimensions), Prisma migrations |
| **Job Queue & Cache** | Redis 7, BullMQ background document ingestion |
| **DevOps** | Docker, Docker Compose, GitHub Actions |

---

## 3. High-Level Architecture

```
                       [ Next.js 14 Frontend ]
                                  |
                           (REST & SSE Stream)
                                  v
                      [ NestJS API Gateway ]
                     /          |           \
           (Prisma) /     (Jobs)|            \ (Internal REST/SSE)
                   v            v             v
       [ PostgreSQL + pgvector ]  [ Redis / BullMQ ]  [ Python FastAPI AI Engine ]
                                                             |
                                                     (Embeddings & Generation)
                                                             v
                                                   [ Google Gemini API ]
                                                (text-embedding-004 & Flash)
```

---

## 4. Quick Start (Local Development)

### Prerequisites
- Node.js 18+ & npm
- Python 3.11+
- Docker & Docker Compose
- Google Gemini API Key ([Get one free on Google AI Studio](https://aistudio.google.com/))

### 1. Clone & Setup Environment
```bash
cp .env.example .env
```
Edit `.env` and set your `GEMINI_API_KEY`:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 2. Start PostgreSQL with pgvector & Redis
```bash
docker compose up -d postgres redis
```

### 3. Run Database Migrations
```bash
cd backend/api
npm install
npx prisma generate
npx prisma migrate deploy
```

### 4. Start Services
In three separate terminal windows:

- **NestJS API Gateway** (Port 3001):
  ```bash
  cd backend/api
  npm run start:dev
  ```
- **FastAPI AI Engine** (Port 8000):
  ```bash
  cd backend/ai-service
  pip install -r requirements.txt
  uvicorn app.main:app --reload --port 8000
  ```
- **Next.js Web Application** (Port 3000):
  ```bash
  cd frontend
  npm install
  npm run dev
  ```

Open your browser at **http://localhost:3000** to access the application.
API documentation (Swagger UI) is available at **http://localhost:3001/api/docs**.

---

## 5. Automated Tests

```bash
# NestJS Unit & E2E Tests
cd backend/api && npm run test

# Python AI Service Pytest
cd backend/ai-service && pytest

# Frontend E2E Tests
cd frontend && npx playwright test
```

---

## 6. License
MIT License. Created by Muhib Khan Full Stack Developer
