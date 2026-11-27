from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.rag.rag_service import rag_service

router = APIRouter()

@router.post("", response_model=ChatResponse)
def chat_rag(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Standard non-streaming RAG question answering.
    """
    return rag_service.answer_question(request, db)

@router.post("/stream")
async def chat_rag_stream(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Streaming RAG question answering using SSE.
    """
    return StreamingResponse(
        rag_service.answer_question_stream(request, db),
        media_type="text/event-stream"
    )
