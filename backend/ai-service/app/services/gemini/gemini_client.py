import google.generativeai as genai
from typing import List, AsyncGenerator
from app.config.settings import settings
import logging

logger = logging.getLogger(__name__)

class GeminiClient:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        if self.api_key:
            genai.configure(api_key=self.api_key, transport="rest")
            self._model = genai.GenerativeModel(settings.GEMINI_MODEL)
            self._embedding_model = settings.GEMINI_EMBEDDING_MODEL
        else:
            logger.warning("GEMINI_API_KEY is not configured. AI capabilities will run in mock mode.")
            self._model = None
            self._embedding_model = None

    def generate_embedding(self, text: str) -> List[float]:
        """
        Generate 768-dimensional vector embedding using Google Gemini Embeddings API.
        """
        if not self.api_key:
            # Deterministic mock embedding for local test without API key
            import hashlib
            seed = int(hashlib.sha256(text.encode()).hexdigest(), 16) % (10 ** 8)
            import random
            random.seed(seed)
            vec = [random.uniform(-1, 1) for _ in range(768)]
            norm = sum(x ** 2 for x in vec) ** 0.5
            return [x / norm for x in vec]

        try:
            model_name = self._embedding_model if self._embedding_model.startswith("models/") else f"models/{self._embedding_model}"
            kwargs = {
                "model": model_name,
                "content": text,
                "task_type": "retrieval_document"
            }
            if "gemini-embedding-001" in model_name:
                kwargs["output_dimensionality"] = 768
            result = genai.embed_content(**kwargs)
            return result["embedding"]
        except Exception as e:
            logger.error(f"Gemini embedding API error: {e}")
            raise e

    def generate_query_embedding(self, query: str) -> List[float]:
        """
        Generate embedding specifically optimized for retrieval queries.
        """
        if not self.api_key:
            return self.generate_embedding(query)

        try:
            model_name = self._embedding_model if self._embedding_model.startswith("models/") else f"models/{self._embedding_model}"
            kwargs = {
                "model": model_name,
                "content": query,
                "task_type": "retrieval_query"
            }
            if "gemini-embedding-001" in model_name:
                kwargs["output_dimensionality"] = 768
            result = genai.embed_content(**kwargs)
            return result["embedding"]
        except Exception as e:
            logger.error(f"Gemini query embedding API error: {e}")
            raise e

    def generate_response(self, system_instruction: str, prompt: str) -> str:
        """
        Generate a non-streaming answer using Gemini.
        """
        if not self.api_key:
            return f"[Dev Mode Mock Answer] Based on the context provided, here is the answer to: '{prompt[:60]}...'"

        try:
            model = genai.GenerativeModel(
                model_name=settings.GEMINI_MODEL,
                system_instruction=system_instruction
            )
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Gemini generation error: {e}")
            raise e

    async def generate_response_stream(self, system_instruction: str, prompt: str) -> AsyncGenerator[str, None]:
        """
        Stream response tokens from Gemini using direct HTTPS SSE streaming.
        """
        if not self.api_key:
            mock_tokens = [
                "Based on the documents provided, ",
                "here is the relevant ",
                "information regarding your inquiry. ",
                "The documents confirm all stated facts."
            ]
            import asyncio
            for token in mock_tokens:
                await asyncio.sleep(0.05)
                yield token
            return

        import json
        import httpx

        model = settings.GEMINI_MODEL
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent?alt=sse&key={self.api_key}"
        
        payload = {
            "contents": [{"parts": [{"text": prompt}]}]
        }
        if system_instruction:
            payload["systemInstruction"] = {
                "parts": [{"text": system_instruction}]
            }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        err_text = await response.aread()
                        logger.error(f"Gemini API streaming error HTTP {response.status_code}: {err_text.decode('utf-8')}")
                        yield f"AI Service Error: {err_text.decode('utf-8')}"
                        return

                    async for line in response.aiter_lines():
                        if line.startswith("data: "):
                            raw_json = line[6:].strip()
                            if not raw_json:
                                continue
                            try:
                                data = json.loads(raw_json)
                                candidates = data.get("candidates", [])
                                if candidates:
                                    content = candidates[0].get("content", {})
                                    parts = content.get("parts", [])
                                    for part in parts:
                                        text_piece = part.get("text", "")
                                        if text_piece:
                                            yield text_piece
                            except Exception as parse_err:
                                logger.warning(f"Failed to parse chunk: {parse_err}")
        except Exception as e:
            logger.error(f"Gemini streaming connection error: {e}")
            yield f"Error generating streaming response: {str(e)}"

gemini_client = GeminiClient()
