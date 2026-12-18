"""Intelligent token-aware recursive chunking service."""
import re
from itertools import groupby
from langchain_text_splitters import RecursiveCharacterTextSplitter
from ..config import settings


def build_splitter(tokenizer) -> RecursiveCharacterTextSplitter:
    return RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
        length_function=lambda t: len(tokenizer.encode(t, add_special_tokens=False)),
    )


def count_tokens(text: str, tokenizer) -> int:
    return len(tokenizer.encode(text, add_special_tokens=False))


def chunk_parts(parts: list[dict], tokenizer) -> list[dict]:
    """Group adjacent parts with identical source metadata, clean, and split recursively."""
    splitter = build_splitter(tokenizer)
    out: list[dict] = []
    key = lambda p: (
        p.get("page_number"),
        p.get("slide_number"),
        p.get("sheet_name"),
        p.get("section_heading"),
    )
    for _, group in groupby(parts, key):
        group_list = list(group)
        text = "\n".join(p["text"] for p in group_list if p.get("text"))
        text = re.sub(r"\n{3,}", "\n\n", re.sub(r"[ \t]+", " ", text)).strip()
        if not text:
            continue
        base_meta = {
            "page_number": group_list[0].get("page_number"),
            "slide_number": group_list[0].get("slide_number"),
            "sheet_name": group_list[0].get("sheet_name"),
            "section_heading": group_list[0].get("section_heading"),
        }
        for piece in splitter.split_text(text):
            cleaned = piece.strip()
            if not cleaned:
                continue
            out.append({
                **base_meta,
                "text": cleaned,
                "token_count": count_tokens(cleaned, tokenizer),
                "source_metadata": {k: v for k, v in base_meta.items() if v is not None},
            })
    return out
