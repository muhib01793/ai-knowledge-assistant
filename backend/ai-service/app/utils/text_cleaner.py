import re

class TextCleaner:
    @staticmethod
    def clean(text: str) -> str:
        if not text:
            return ""
        # Remove null bytes
        text = text.replace("\x00", "")
        # Normalize multiple spaces, tabs, and non-breaking spaces
        text = re.sub(r"[ \t\u00A0]+", " ", text)
        # Collapse excessive newlines (max 2 consecutive newlines)
        text = re.sub(r"\n{3,}", "\n\n", text)
        # Strip trailing and leading whitespace
        return text.strip()
