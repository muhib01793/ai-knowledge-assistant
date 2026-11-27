from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.document import ProcessDocumentRequest, ProcessDocumentResponse
from app.services.document_parser.parser_factory import DocumentParserFactory
from app.services.chunking.text_chunker import TextChunker
from app.services.embeddings.embedding_service import embedding_service
from app.models.document_chunk import DocumentChunkModel
from app.config.settings import settings
import logging
import os
import json

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/process", response_model=ProcessDocumentResponse)
def process_document(request: ProcessDocumentRequest, db: Session = Depends(get_db)):
    """
    Ingests, parses, chunks, embeds, and stores a document.
    """
    if not os.path.exists(request.filePath):
        raise HTTPException(status_code=400, detail=f"Target file does not exist: {request.filePath}")

    try:
        # 1. Parse text by pages
        pages = DocumentParserFactory.parse(request.filePath, request.mimeType)
        if not pages:
            raise HTTPException(status_code=422, detail="No readable text could be extracted from the document")

        total_words = sum(len(p["text"].split()) for p in pages)
        page_count = len(pages)

        # 2. Chunk text
        chunker = TextChunker(chunk_size=settings.CHUNK_SIZE, chunk_overlap=settings.CHUNK_OVERLAP)
        chunks = chunker.chunk_document(pages)
        logger.info(f"Generated {len(chunks)} chunks for document {request.documentId}")

        # 3. Clean up any previous chunks if re-processing
        db.query(DocumentChunkModel).filter(DocumentChunkModel.document_id == request.documentId).delete()

        # 4. Generate embeddings and save to pgvector
        created_records = []
        for chunk in chunks:
            embedding = embedding_service.embed_chunk(chunk)
            chunk_record = DocumentChunkModel(
                document_id=request.documentId,
                user_id=request.userId,
                content=chunk.content,
                chunk_index=chunk.chunk_index,
                page_number=chunk.page_number,
                embedding=json.dumps(embedding) if isinstance(embedding, list) else str(embedding)
            )
            created_records.append(chunk_record)

        db.add_all(created_records)
        db.commit()

        return ProcessDocumentResponse(
            success=True,
            documentId=request.documentId,
            chunksCreated=len(created_records),
            pageCount=page_count,
            wordCount=total_words
        )

    except Exception as e:
        db.rollback()
        logger.error(f"Failed to process document {request.documentId}: {e}")
        return ProcessDocumentResponse(
            success=False,
            documentId=request.documentId,
            chunksCreated=0,
            error=str(e)
        )
