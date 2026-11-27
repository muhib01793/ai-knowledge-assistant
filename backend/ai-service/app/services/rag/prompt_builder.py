from typing import List
from app.schemas.chat import DocumentSourceReference, ChatHistoryItem

class PromptBuilder:
    SYSTEM_INSTRUCTION = """You are an Enterprise AI Knowledge Assistant.
Your duty is to answer the user's questions helpfully, politely, and accurately.
If relevant Document Excerpts are provided, base your answers strictly on them and cite the relevant document names/pages.
For general conversational greetings (such as "hello", "hi", "how are you"), respond naturally and warmly, welcoming the user and offering to help them analyze their uploaded documents.
If a question specifically asks for facts or information that should be in documents but no matching document excerpts are found, state politely that the uploaded documents do not contain that specific information."""

    @staticmethod
    def build_context_prompt(
        question: str,
        sources: List[DocumentSourceReference],
        history: List[ChatHistoryItem]
    ) -> str:
        # Build context section
        if not sources:
            context_block = "No relevant document excerpts were found in the knowledge base."
        else:
            context_pieces = []
            for idx, src in enumerate(sources):
                page_info = f" (Page {src.pageNumber})" if src.pageNumber else ""
                piece = (
                    f"--- DOCUMENT EXCERPT {idx + 1} [Source: {src.documentName}{page_info}] ---\n"
                    f"{src.chunkContent}\n"
                )
                context_pieces.append(piece)
            context_block = "\n".join(context_pieces)

        # Build conversation history
        history_pieces = []
        if history:
            for item in history:
                speaker = "User" if item.role == "user" else "Assistant"
                history_pieces.append(f"{speaker}: {item.content}")
        history_block = "\n".join(history_pieces) if history_pieces else "No previous conversation turns."

        prompt = f"""
=== RETRIEVED DOCUMENT CONTEXT ===
{context_block}

=== RECENT CONVERSATION HISTORY ===
{history_block}

=== CURRENT USER QUESTION ===
{question}

Provide your answer based on the retrieved document context above:
"""
        return prompt.strip()
