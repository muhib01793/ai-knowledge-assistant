# API Reference

Interactive OpenAPI documentation is live at: `http://localhost:3001/api/docs`

## Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate with email/password and obtain JWT pair |
| `POST` | `/api/auth/refresh` | Exchange refresh token for new access token |
| `POST` | `/api/auth/logout` | Invalidate active refresh tokens |

## Documents Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/documents/upload` | Upload PDF/TXT file (multipart/form-data) |
| `GET` | `/api/documents` | List user documents with indexing status |
| `GET` | `/api/documents/:id` | Get document metadata and status |
| `DELETE` | `/api/documents/:id` | Delete document and vectorized chunks |

## AI Chat Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/conversations` | Create a new conversation session |
| `GET` | `/api/conversations` | List user conversations |
| `GET` | `/api/conversations/:id` | Get conversation with full message history |
| `DELETE` | `/api/conversations/:id` | Delete conversation and messages |
| `POST` | `/api/chat` | Submit question to RAG pipeline (JSON answer) |
| `POST` | `/api/chat/stream` | Submit question with Server-Sent Events (SSE) streaming |
