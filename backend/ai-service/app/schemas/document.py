from pydantic import BaseModel
from typing import Optional

class ProcessDocumentRequest(BaseModel):
    documentId: str
    userId: str
    filePath: str
    mimeType: str

class ProcessDocumentResponse(BaseModel):
    success: bool
    documentId: str
    chunksCreated: int
    pageCount: Optional[int] = None
    wordCount: Optional[int] = None
    error: Optional[str] = None
