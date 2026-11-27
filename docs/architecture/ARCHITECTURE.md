# Architecture Documentation

## 1. System Overview

The Enterprise AI Knowledge Assistant is built as a modular monorepo cleanly partitioning responsibilities:

1. **Next.js Frontend (`frontend`)**: Client-side single-page dashboard communicating with the NestJS API gateway.
2. **NestJS Gateway (`backend/api`)**: Core business logic, authentication, document record lifecycle, authorization, and message history.
3. **Python AI Service (`backend/ai-service`)**: High-performance AI microservice handling document parsing, text chunking, Gemini vector embeddings, pgvector retrieval, and prompt augmentation.
4. **PostgreSQL with pgvector**: Central database maintaining relational state and vector embeddings (768 dimensions).
5. **Redis & BullMQ**: Background asynchronous queueing for document ingestion.

## 2. RAG Pipeline Data Flow

```
1. User uploads Document (PDF/TXT) -> NestJS API
2. NestJS saves file, creates DB record (status=PENDING), and queues job in BullMQ
3. DocumentProcessor picks up job and invokes FastAPI /api/v1/documents/process
4. FastAPI extracts text (PyPDF2), splits into sentences with overlap (TextChunker)
5. FastAPI calls Google Gemini (text-embedding-004) to obtain 768-D vectors
6. Embeddings saved to document_chunks table in PostgreSQL
7. Document marked as COMPLETED

8. User submits question -> NestJS /api/chat/stream
9. NestJS validates session and forwards to FastAPI /api/v1/chat/stream
10. FastAPI generates query embedding via Gemini
11. Cosine similarity search against pgvector filtered by user_id and document_ids
12. Retrieved chunks formatted into PromptBuilder context
13. Gemini 1.5 Flash streams generated tokens back through SSE
14. Citations and complete message saved to conversation history
```
