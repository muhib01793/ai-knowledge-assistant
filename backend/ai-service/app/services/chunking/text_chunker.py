from dataclasses import dataclass
from typing import List
import re

@dataclass
class TextChunk:
    content: str
    chunk_index: int
    page_number: int

class TextChunker:
    def __init__(self, chunk_size: int = 1000, chunk_overlap: int = 200):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def chunk_document(self, pages: List[dict]) -> List[TextChunk]:
        """
        Chunks pages preserving sentence boundaries and overlapping context.
        """
        chunks: List[TextChunk] = []
        global_index = 0

        for page in pages:
            page_text = page["text"]
            page_num = page["page_number"]

            if len(page_text) <= self.chunk_size:
                chunks.append(TextChunk(
                    content=page_text,
                    chunk_index=global_index,
                    page_number=page_num
                ))
                global_index += 1
                continue

            # Split into sentences or clause segments
            sentences = re.split(r'(?<=[.?!])\s+', page_text)
            current_chunk = ""

            for sentence in sentences:
                if len(current_chunk) + len(sentence) + 1 <= self.chunk_size:
                    current_chunk = f"{current_chunk} {sentence}".strip()
                else:
                    if current_chunk:
                        chunks.append(TextChunk(
                            content=current_chunk,
                            chunk_index=global_index,
                            page_number=page_num
                        ))
                        global_index += 1
                        
                        # Apply overlap by taking trailing chars of current_chunk
                        overlap_start = max(0, len(current_chunk) - self.chunk_overlap)
                        current_chunk = current_chunk[overlap_start:].strip() + " " + sentence
                    else:
                        # Single sentence exceeds chunk_size, split by character window
                        for i in range(0, len(sentence), self.chunk_size - self.chunk_overlap):
                            sub = sentence[i:i + self.chunk_size]
                            chunks.append(TextChunk(
                                content=sub,
                                chunk_index=global_index,
                                page_number=page_num
                            ))
                            global_index += 1
                        current_chunk = ""

            if current_chunk.strip():
                chunks.append(TextChunk(
                    content=current_chunk.strip(),
                    chunk_index=global_index,
                    page_number=page_num
                ))
                global_index += 1

        return chunks
