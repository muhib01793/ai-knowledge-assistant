from typing import List, Dict
from app.services.document_parser.pdf_parser import PDFParser
from app.services.document_parser.txt_parser import TXTParser

class DocumentParserFactory:
    @staticmethod
    def parse(file_path: str, mime_type: str) -> List[Dict]:
        mime = mime_type.lower()
        if "pdf" in mime or file_path.lower().endswith(".pdf"):
            return PDFParser.extract_text(file_path)
        elif "text/plain" in mime or file_path.lower().endswith(".txt"):
            return TXTParser.extract_text(file_path)
        else:
            raise ValueError(f"Unsupported document format: {mime_type}")
