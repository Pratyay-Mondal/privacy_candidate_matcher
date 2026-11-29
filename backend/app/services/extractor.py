import io
from typing import Union
from pypdf import PdfReader

class TextExtractor:
    @staticmethod
    def extract_from_bytes(file_bytes: bytes, filename: str) -> str:
        """Extract plain text from PDF or TXT file bytes."""
        lower_name = filename.lower()
        if lower_name.endswith(".pdf"):
            return TextExtractor.extract_from_pdf(file_bytes)
        elif lower_name.endswith(".txt") or lower_name.endswith(".md"):
            return TextExtractor.extract_from_text(file_bytes)
        else:
            # Try text extraction as fallback
            try:
                return TextExtractor.extract_from_text(file_bytes)
            except Exception:
                raise ValueError(f"Unsupported file format: {filename}. Please upload .pdf or .txt files.")

    @staticmethod
    def extract_from_pdf(file_bytes: bytes) -> str:
        """Extract text from PDF bytes using pypdf."""
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            pages_text = []
            for i, page in enumerate(reader.pages):
                text = page.extract_text() or ""
                if text.strip():
                    pages_text.append(text.strip())
            extracted = "\n\n".join(pages_text)
            if not extracted.strip():
                raise ValueError("The PDF appears empty or contains non-extractable scanned images.")
            return extracted
        except Exception as e:
            if "Unsupported file format" in str(e) or "empty" in str(e):
                raise
            raise ValueError(f"Failed to extract text from PDF: {str(e)}")

    @staticmethod
    def extract_from_text(file_bytes: bytes) -> str:
        """Decode plain text bytes supporting UTF-8, Latin-1, or CP1252."""
        for encoding in ["utf-8", "latin-1", "cp1252"]:
            try:
                text = file_bytes.decode(encoding)
                return text.strip()
            except UnicodeDecodeError:
                continue
        raise ValueError("Failed to decode text file. Ensure UTF-8 encoding.")

