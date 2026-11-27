import pytest
from app.services.rag.prompt_builder import PromptBuilder
from app.schemas.chat import DocumentSourceReference, ChatHistoryItem

def test_prompt_builder_with_sources():
    sources = [
        DocumentSourceReference(
            documentId="doc-1",
            documentName="policy.pdf",
            chunkId="chunk-1",
            chunkContent="Company policy requires annual training.",
            pageNumber=2,
            similarityScore=0.88
        )
    ]
    prompt = PromptBuilder.build_context_prompt(
        question="What are the training requirements?",
        sources=sources,
        history=[]
    )
    assert "policy.pdf" in prompt
    assert "Page 2" in prompt
    assert "Company policy requires annual training." in prompt
    assert "What are the training requirements?" in prompt

def test_prompt_builder_no_sources():
    prompt = PromptBuilder.build_context_prompt(
        question="Who is the CEO?",
        sources=[],
        history=[]
    )
    assert "No relevant document excerpts were found" in prompt
