import json
from typing import AsyncGenerator
from sqlalchemy.orm import Session
from app.schemas.chat import ChatRequest, ChatResponse, DocumentSourceReference
from app.services.gemini.gemini_client import gemini_client
from app.services.embeddings.embedding_service import embedding_service
from app.services.retrieval.vector_retrieval import vector_retrieval_service
from app.services.rag.prompt_builder import PromptBuilder
from app.config.settings import settings
import logging

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self):
        self.embedding_service = embedding_service
        self.retrieval_service = vector_retrieval_service
        self.gemini = gemini_client

    def answer_question(self, request: ChatRequest, db: Session) -> ChatResponse:
        """
        Standard non-streaming RAG pipeline:
        1. Embed user query using Gemini embedding model
        2. Query pgvector for semantically similar chunks with user isolation
        3. If no relevant chunks meet threshold, return informative message
        4. Construct augmented prompt with retrieved context
        5. Invoke Gemini LLM for synthesis
        6. Return answer and source citations
        """
        # Step 1: Query embedding
        query_vector = self.embedding_service.embed_query(request.question)

        # Step 2: Semantic retrieval
        sources = self.retrieval_service.search_similar_chunks(
            db=db,
            query_embedding=query_vector,
            user_id=request.userId,
            document_ids=request.documentIds,
            top_k=settings.TOP_K_CHUNKS,
            threshold=settings.SIMILARITY_THRESHOLD
        )

        # Step 3: Handle empty context
        if not sources:
            return ChatResponse(
                answer="I cannot find sufficient information in your uploaded documents to answer this question. Please ensure you have uploaded documents covering this topic or try rephrasing.",
                sources=[],
                conversationId=request.conversationId
            )

        # Step 4: Build prompt
        prompt = PromptBuilder.build_context_prompt(
            question=request.question,
            sources=sources,
            history=request.history or []
        )

        # Step 5: Generate answer
        answer = self.gemini.generate_response(
            system_instruction=PromptBuilder.SYSTEM_INSTRUCTION,
            prompt=prompt
        )

        return ChatResponse(
            answer=answer,
            sources=sources,
            conversationId=request.conversationId
        )

    async def answer_question_stream(
        self, request: ChatRequest, db: Session
    ) -> AsyncGenerator[str, None]:
        """
        Streaming RAG pipeline delivering Server-Sent Events (SSE).
        Emits:
        - `sources` event upfront with citation cards
        - `token` events progressively as Gemini generates text
        - `done` event on completion
        """
        query_vector = self.embedding_service.embed_query(request.question)

        sources = self.retrieval_service.search_similar_chunks(
            db=db,
            query_embedding=query_vector,
            user_id=request.userId,
            document_ids=request.documentIds,
            top_k=settings.TOP_K_CHUNKS,
            threshold=settings.SIMILARITY_THRESHOLD
        )

        # Emit source references first
        yield f"data: {json.dumps({'type': 'sources', 'sources': [s.dict() for s in sources]})}\n\n"

        prompt = PromptBuilder.build_context_prompt(
            question=request.question,
            sources=sources,
            history=request.history or []
        )

        async for token in self.gemini.generate_response_stream(
            system_instruction=PromptBuilder.SYSTEM_INSTRUCTION,
            prompt=prompt
        ):
            yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

rag_service = RAGService()
