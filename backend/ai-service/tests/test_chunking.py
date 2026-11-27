import pytest
from app.services.chunking.text_chunker import TextChunker

def test_chunker_basic():
    chunker = TextChunker(chunk_size=50, chunk_overlap=10)
    pages = [
        {"page_number": 1, "text": "This is a simple sentence. This is the second sentence."}
    ]
    chunks = chunker.chunk_document(pages)
    assert len(chunks) >= 1
    assert chunks[0].page_number == 1
    assert "sentence" in chunks[0].content

def test_chunker_empty():
    chunker = TextChunker(chunk_size=100, chunk_overlap=20)
    chunks = chunker.chunk_document([])
    assert len(chunks) == 0
