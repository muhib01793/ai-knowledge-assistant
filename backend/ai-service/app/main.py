from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import documents, chat, health
from app.config.settings import settings
import logging

logging.basicConfig(level=settings.LOG_LEVEL)
logger = logging.getLogger("rag-service")

app = FastAPI(
    title=settings.APP_NAME,
    description="Enterprise RAG Engine powered by Google Gemini and pgvector",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Route prefixes
app.include_router(health.router, prefix="/health", tags=["Health"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["Documents"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat & RAG"])

@app.get("/")
def root():
    return {
        "service": "AI Knowledge Assistant RAG Service",
        "status": "running",
        "docs": "/docs"
    }
