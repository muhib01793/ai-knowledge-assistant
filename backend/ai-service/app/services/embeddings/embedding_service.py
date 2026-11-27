from typing import List
from app.services.chunking.text_chunker import TextChunk
from app.services.gemini.gemini_client import gemini_client
import logging

logger = logging.getLogger(__name__)

class EmbeddingService:
    def __init__(self):
        self.client = gemini_client

    def embed_chunk(self, chunk: TextChunk) -> List[float]:
        return self.client.generate_embedding(chunk.content)

    def embed_query(self, query: str) -> List[float]:
        return self.client.generate_query_embedding(query)

embedding_service = EmbeddingService()
