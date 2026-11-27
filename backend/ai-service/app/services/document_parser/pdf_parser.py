import os
import PyPDF2
from typing import List, Dict
from app.utils.text_cleaner import TextCleaner
import logging

logger = logging.getLogger(__name__)

class PDFParser:
    @staticmethod
    def extract_text(file_path: str) -> List[Dict]:
        """
        Extract text from each page of a PDF file.
        Returns a list of dicts: [{'page_number': int, 'text': str}]
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"PDF file not found at {file_path}")

        extracted_pages = []
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            total_pages = len(reader.pages)
            logger.info(f"Extracting {total_pages} pages from PDF: {file_path}")

            for idx, page in enumerate(reader.pages):
                raw_text = page.extract_text() or ""
                cleaned_text = TextCleaner.clean(raw_text)
                if cleaned_text:
                    extracted_pages.append({
                        "page_number": idx + 1,
                        "text": cleaned_text
                    })

        return extracted_pages
