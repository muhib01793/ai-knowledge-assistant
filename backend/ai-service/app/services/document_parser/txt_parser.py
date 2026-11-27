import os
from typing import List, Dict
from app.utils.text_cleaner import TextCleaner

class TXTParser:
    @staticmethod
    def extract_text(file_path: str) -> List[Dict]:
        """
        Extract text from a plain text file.
        Returns: [{'page_number': 1, 'text': str}]
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Text file not found at {file_path}")

        # Try utf-8 first, fallback to latin-1
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
        except UnicodeDecodeError:
            with open(file_path, "r", encoding="latin-1") as f:
                content = f.read()

        cleaned = TextCleaner.clean(content)
        return [{"page_number": 1, "text": cleaned}] if cleaned else []
