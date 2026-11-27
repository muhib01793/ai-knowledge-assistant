from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
from app.config.settings import settings

router = APIRouter()

@router.get("")
def health_check(db: Session = Depends(get_db)):
    db_healthy = False
    try:
        db.execute(text("SELECT 1"))
        db_healthy = True
    except Exception:
        db_healthy = False

    return {
        "status": "healthy" if db_healthy else "degraded",
        "service": "ai-rag-service",
        "database_connected": db_healthy,
        "gemini_api_configured": bool(settings.GEMINI_API_KEY),
        "embedding_model": settings.GEMINI_EMBEDDING_MODEL,
        "llm_model": settings.GEMINI_MODEL
    }
