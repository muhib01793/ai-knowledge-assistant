from pydantic import BaseModel, Field
from typing import List, Optional

class ChatHistoryItem(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    conversationId: str
    userId: str
    question: str
    documentIds: Optional[List[str]] = None
    history: Optional[List[ChatHistoryItem]] = Field(default_factory=list)

class DocumentSourceReference(BaseModel):
    documentId: str
    documentName: str
    chunkId: str
    chunkContent: str
    pageNumber: Optional[int] = None
    similarityScore: float

class ChatResponse(BaseModel):
    answer: str
    sources: List[DocumentSourceReference] = Field(default_factory=list)
    conversationId: str

class StreamEvent(BaseModel):
    type: str # 'token', 'sources', 'done', 'error'
    content: Optional[str] = None
    sources: Optional[List[DocumentSourceReference]] = None
    error: Optional[str] = None
