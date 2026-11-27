import json
import logging
import numpy as np
from typing import List, Optional
from sqlalchemy.orm import Session
from app.schemas.chat import DocumentSourceReference
from app.models.document_chunk import DocumentChunkModel, DocumentModel
from app.config.settings import settings

logger = logging.getLogger(__name__)

class VectorRetrievalService:
    @staticmethod
    def search_similar_chunks(
        db: Session,
        query_embedding: List[float],
        user_id: str,
        document_ids: Optional[List[str]] = None,
        top_k: int = 5,
        threshold: float = 0.60
    ) -> List[DocumentSourceReference]:
        """
        Perform cosine similarity search against stored document chunks.
        Calculates exact cosine similarity with NumPy.
        Enforces user isolation and optional document filter.
        """
        try:
            chunks_query = (
                db.query(DocumentChunkModel, DocumentModel.original_name)
                .join(DocumentModel, DocumentModel.id == DocumentChunkModel.document_id)
                .filter(DocumentChunkModel.user_id == user_id)
                .filter(DocumentChunkModel.embedding.isnot(None))
            )
            if document_ids and len(document_ids) > 0:
                chunks_query = chunks_query.filter(DocumentChunkModel.document_id.in_(document_ids))
            
            records = chunks_query.all()
            if not records:
                return []

            q_vec = np.array(query_embedding, dtype=np.float32)
            q_norm = float(np.linalg.norm(q_vec))
            if q_norm == 0:
                q_norm = 1e-10

            scored = []
            for chunk_row, doc_name in records:
                try:
                    raw_emb = chunk_row.embedding
                    if not raw_emb:
                        continue
                    if isinstance(raw_emb, str):
                        c_vec = np.array(json.loads(raw_emb), dtype=np.float32)
                    elif isinstance(raw_emb, list):
                        c_vec = np.array(raw_emb, dtype=np.float32)
                    else:
                        continue

                    c_norm = float(np.linalg.norm(c_vec))
                    if c_norm == 0:
                        c_norm = 1e-10

                    similarity = float(np.dot(q_vec, c_vec) / (q_norm * c_norm))
                    if similarity >= threshold:
                        scored.append((similarity, chunk_row, doc_name))
                except Exception as ex:
                    logger.warning(f"Error computing chunk similarity: {ex}")

            scored.sort(key=lambda x: x[0], reverse=True)
            sources: List[DocumentSourceReference] = []
            for sim, chunk_row, doc_name in scored[:top_k]:
                sources.append(
                    DocumentSourceReference(
                        chunkId=chunk_row.id,
                        documentId=chunk_row.document_id,
                        documentName=doc_name,
                        chunkContent=chunk_row.content,
                        pageNumber=chunk_row.page_number,
                        similarityScore=round(sim, 4)
                    )
                )

            logger.info(f"Retrieved {len(sources)} relevant chunks with threshold >= {threshold}")
            return sources
        except Exception as e:
            logger.error(f"Vector search failed: {e}")
            return []

vector_retrieval_service = VectorRetrievalService()
