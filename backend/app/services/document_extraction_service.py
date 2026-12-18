import subprocess, tempfile
from pathlib import Path
import fitz, openpyxl, pandas as pd
from charset_normalizer import from_bytes
from docx import Document as Docx
from pptx import Presentation
from striprtf.striprtf import rtf_to_text
from ..config import settings

LEGACY = {"doc": "docx", "xls": "xlsx", "ppt": "pptx"}
ALLOWED = {"pdf", "docx", "txt", "xlsx", "csv", "pptx", "md", "rtf", *LEGACY}

def part(text, page=None, slide=None, sheet=None, heading=None):
    return {"text": text, "page_number": page, "slide_number": slide,
            "sheet_name": sheet, "section_heading": heading}

def decode(path):
    best = from_bytes(path.read_bytes()).best()
    if best is None: raise ValueError("Unreadable text encoding")
    return str(best)

def extract(path: Path, ext: str) -> list[dict]:
    if ext in LEGACY:
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run([settings.soffice_path, "--headless", "--convert-to", LEGACY[ext],
                            "--outdir", tmp, str(path.resolve())], check=True, timeout=120)
            return extract(Path(tmp) / f"{path.stem}.{LEGACY[ext]}", LEGACY[ext])
    parts = []
    if ext == "pdf":
        with fitz.open(path) as pdf:
            if pdf.needs_pass: raise ValueError("The PDF is password-protected")
            parts = [part(p.get_text(), page=i) for i, p in enumerate(pdf, 1)]
    elif ext == "docx":
        heading, lines = None, []
        doc = Docx(path)
        for p in doc.paragraphs:
            if p.style.name.startswith("Heading"):
                parts.append(part("\n".join(lines), heading=heading))
                heading, lines = p.text[:500], []
            lines.append(p.text)
        parts.append(part("\n".join(lines), heading=heading))
        for t in doc.tables:
            parts.append(part("\n".join(" | ".join(c.text for c in r.cells) for r in t.rows), heading="Table"))
    elif ext == "pptx":
        for i, slide in enumerate(Presentation(path).slides, 1):
            texts = []
            for s in slide.shapes:
                if s.has_text_frame: texts.append(s.text_frame.text)
                elif s.has_table:
                    texts += [" | ".join(c.text for c in r.cells) for r in s.table.rows]
            parts.append(part("\n".join(texts), slide=i))
    elif ext == "xlsx":
        book = openpyxl.load_workbook(path, read_only=True, data_only=True)
        for ws in book.worksheets:
            header = None
            for n, row in enumerate(ws.iter_rows(values_only=True), 1):
                if not any(v is not None for v in row): continue
                if header is None:
                    header = [str(v or "") for v in row]
                    continue
                text = "; ".join(f"{h}: {v}" for h, v in zip(header, row) if v is not None)
                parts.append(part(f"Row {n}: {text}", sheet=ws.title))
        book.close()
    elif ext == "csv":
        import io
        frame = pd.read_csv(io.StringIO(decode(path)), sep=None, engine="python", dtype=str).fillna("")
        for n, row in enumerate(frame.to_dict("records"), 2):
            parts.append(part(f"Row {n}: " + "; ".join(f"{k}: {v}" for k, v in row.items())))
    else:
        text = decode(path)
        parts = [part(rtf_to_text(text) if ext == "rtf" else text)]
    return parts
