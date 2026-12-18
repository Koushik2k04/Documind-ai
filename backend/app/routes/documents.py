import logging, uuid, zipfile
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy import func, select
from ..config import settings
from ..database import Chunk, Document, get_db
from ..services import rag_service as rag
from ..services.chunking_service import count_tokens
from ..services.document_extraction_service import ALLOWED, extract
from .auth import current_user

router = APIRouter(prefix="/api/documents")

def valid_content(data, ext):
    if ext == "pdf": return data.startswith(b"%PDF")
    if ext in {"docx", "xlsx", "pptx"}: return data.startswith(b"PK")
    if ext in {"doc", "xls", "ppt"}: return data.startswith(b"\xd0\xcf\x11\xe0")
    if ext == "rtf": return data.startswith(b"{\\rtf")
    return b"\x00" not in data or data[:2] in (b"\xff\xfe", b"\xfe\xff")

def view(d):
    return {"id": d.id, "file_name": d.file_name, "file_size": d.file_size,
            "status": d.processing_status, "error": d.error_message}

def owned(db, doc_id, user):
    doc = db.get(Document, doc_id)
    if not doc or doc.user_id != user.id: raise HTTPException(404, "Document not found")
    return doc

def process(db, doc, user_id):
    stage = "extracting"
    try:
        doc.processing_status = "extracting"
        doc.extraction_status = "in_progress"
        doc.failed_stage = None
        doc.error_message = None
        db.commit()

        raw_parts = extract(Path(doc.file_path), doc.file_type)
        doc.extracted_text_length = sum(len(p.get("text") or "") for p in raw_parts)
        doc.unit_count = len({
            p.get("page_number") or p.get("slide_number") or p.get("sheet_name")
            for p in raw_parts
            if p.get("page_number") or p.get("slide_number") or p.get("sheet_name")
        }) or (1 if raw_parts else 0)
        if not raw_parts or doc.extracted_text_length == 0:
            raise ValueError("No readable text found")
        doc.extraction_status = "completed"

        stage = "chunking"
        doc.processing_status = "chunking"
        doc.chunking_status = "in_progress"
        db.commit()

        parts = rag.chunk(raw_parts)
        if not parts:
            raise ValueError("No readable text found after chunking")
        rows = [
            Chunk(
                document_id=doc.id,
                chunk_index=i,
                chunk_text=p["text"],
                page_number=p.get("page_number"),
                slide_number=p.get("slide_number"),
                sheet_name=p.get("sheet_name"),
                section_heading=p.get("section_heading"),
                token_count=p.get("token_count", 0),
                source_metadata=p.get("source_metadata"),
                embedding_status="pending",
                indexed_in_faiss=False,
            )
            for i, p in enumerate(parts)
        ]
        db.add_all(rows)
        db.flush()
        doc.chunking_status = "completed"

        stage = "embedding"
        doc.processing_status = "embedding"
        doc.embedding_status = "in_progress"
        doc.indexing_status = "in_progress"
        db.commit()

        rag.add(user_id, [r.id for r in rows], [r.chunk_text for r in rows])
        for r in rows:
            r.embedding_status = "completed"
            r.indexed_in_faiss = True
        doc.embedding_status = "completed"
        doc.indexing_status = "completed"
        doc.processing_status = "completed"
        db.commit()
    except Exception as e:
        logging.exception("Processing failed at stage=%s", stage)
        db.rollback()
        doc = db.get(Document, doc.id)
        doc.processing_status = "failed"
        doc.failed_stage = stage
        if stage == "extracting":
            doc.extraction_status = "failed"
        elif stage == "chunking":
            doc.chunking_status = "failed"
        else:
            doc.embedding_status = "failed"
            doc.indexing_status = "failed"
        doc.error_message = str(e)[:500] if isinstance(e, ValueError) else "Could not read this file"
        db.commit()
    return doc

@router.post("/upload", status_code=201)
def upload(files: list[UploadFile], user=Depends(current_user), db=Depends(get_db)):
    if len(files) > 10: raise HTTPException(400, "Upload at most 10 files")
    limit, checked = settings.max_file_mb * 1024 * 1024, []
    for f in files:
        name = Path(f.filename or "").name[-255:]
        ext = Path(name).suffix.lower().lstrip(".")
        data = f.file.read(limit + 1)
        if ext not in ALLOWED: raise HTTPException(415, f"{name}: unsupported type")
        if not data or len(data) > limit: raise HTTPException(413, f"{name}: empty or too large")
        if not valid_content(data, ext): raise HTTPException(400, f"{name}: content does not match type")
        if ext in {"docx", "xlsx", "pptx"}:
            try:
                with zipfile.ZipFile(f.file) as z:
                    if sum(i.file_size for i in z.infolist()) > 10 * limit:
                        raise HTTPException(413, f"{name}: expands too much")
            except zipfile.BadZipFile:
                raise HTTPException(400, f"{name}: corrupted file")
        checked.append((name, ext, data))
    folder = Path("uploads") / str(user.id)
    folder.mkdir(parents=True, exist_ok=True)
    results = []
    for name, ext, data in checked:
        path = folder / f"{uuid.uuid4().hex}.{ext}"
        path.write_bytes(data)
        doc = Document(user_id=user.id, file_name=name, file_type=ext, file_path=str(path),
                       file_size=len(data), processing_status="processing")
        db.add(doc)
        db.commit()
        results.append(view(process(db, doc, user.id)))
    return results

@router.get("")
def list_documents(user=Depends(current_user), db=Depends(get_db)):
    return [view(d) for d in db.scalars(select(Document).where(Document.user_id == user.id))]

@router.get("/{doc_id}")
def get_document(doc_id: int, user=Depends(current_user), db=Depends(get_db)):
    return view(owned(db, doc_id, user))

@router.delete("/{doc_id}", status_code=204)
def delete_document(doc_id: int, user=Depends(current_user), db=Depends(get_db)):
    doc = owned(db, doc_id, user)
    chunk_ids = list(db.scalars(select(Chunk.id).where(Chunk.document_id == doc.id)))
    rag.remove(user.id, chunk_ids)
    db.query(Chunk).filter(Chunk.document_id == doc.id).delete()
    Path(doc.file_path).unlink(missing_ok=True)
    db.delete(doc)
    db.commit()


@router.get("/{doc_id}/processing-details")
def processing_details(doc_id: int, user=Depends(current_user), db=Depends(get_db)):
    doc = owned(db, doc_id, user)
    chunks = list(db.scalars(select(Chunk).where(Chunk.document_id == doc.id).order_by(Chunk.chunk_index)))

    dirty = False
    for c in chunks:
        if (not c.token_count) and c.chunk_text:
            c.token_count = count_tokens(c.chunk_text, rag.model.tokenizer)
            dirty = True

    index = rag.load(user.id)
    faiss_total = int(index.ntotal) if index is not None else 0

    if doc.processing_status == "completed" and chunks:
        if not doc.extracted_text_length:
            doc.extracted_text_length = sum(len(c.chunk_text or "") for c in chunks)
            dirty = True
        if not doc.unit_count:
            doc.unit_count = len({
                c.page_number or c.slide_number or c.sheet_name
                for c in chunks
                if c.page_number or c.slide_number or c.sheet_name
            }) or 1
            dirty = True
        for attr in ("extraction_status", "chunking_status", "embedding_status", "indexing_status"):
            if getattr(doc, attr) in (None, "pending"):
                setattr(doc, attr, "completed")
                dirty = True
        if faiss_total > 0:
            for c in chunks:
                if c.embedding_status in (None, "pending"):
                    c.embedding_status = "completed"
                    dirty = True
                if not c.indexed_in_faiss:
                    c.indexed_in_faiss = True
                    dirty = True

    if dirty:
        db.commit()

    token_counts = [c.token_count or 0 for c in chunks]
    embedded_count = sum(1 for c in chunks if c.embedding_status == "completed")
    failed_embed_count = sum(1 for c in chunks if c.embedding_status == "failed")
    indexed_count = sum(1 for c in chunks if c.indexed_in_faiss) if faiss_total > 0 else 0

    return {
        "document": {
            "id": doc.id,
            "file_name": doc.file_name,
            "file_type": doc.file_type,
            "file_size": doc.file_size,
            "created_at": doc.created_at.isoformat() if doc.created_at else None,
            "extracted_text_length": doc.extracted_text_length or 0,
            "unit_count": doc.unit_count or 0,
            "processing_status": doc.processing_status,
            "extraction_status": doc.extraction_status or doc.processing_status,
            "chunking_status": doc.chunking_status or doc.processing_status,
            "embedding_status": doc.embedding_status or doc.processing_status,
            "indexing_status": doc.indexing_status or doc.processing_status,
            "failed_stage": doc.failed_stage,
            "error_message": doc.error_message,
        },
        "chunking": {
            "total_chunks": len(chunks),
            "configured_chunk_size": settings.chunk_size,
            "configured_chunk_overlap": settings.chunk_overlap,
            "min_chunk_tokens": min(token_counts) if token_counts else 0,
            "max_chunk_tokens": max(token_counts) if token_counts else 0,
            "avg_chunk_tokens": round(sum(token_counts) / len(token_counts), 1) if token_counts else 0,
            "total_tokens": sum(token_counts),
        },
        "embedding": {
            "total_embedded": embedded_count,
            "failed_embeddings": failed_embed_count,
            "embedding_model": settings.embedding_model,
            "embedding_dimensions": rag.model.get_sentence_embedding_dimension(),
            "faiss_indexed_vectors": indexed_count,
        },
    }


@router.get("/{doc_id}/chunks")
def list_chunks(
    doc_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str = Query("", max_length=200),
    page_number: int | None = Query(None, ge=1),
    slide_number: int | None = Query(None, ge=1),
    user=Depends(current_user),
    db=Depends(get_db),
):
    doc = owned(db, doc_id, user)
    stmt = select(Chunk).where(Chunk.document_id == doc.id)
    if search.strip():
        stmt = stmt.where(Chunk.chunk_text.ilike(f"%{search.strip()}%"))
    if page_number is not None:
        stmt = stmt.where(Chunk.page_number == page_number)
    if slide_number is not None:
        stmt = stmt.where(Chunk.slide_number == slide_number)

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = list(
        db.scalars(
            stmt.order_by(Chunk.chunk_index)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    )
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "id": c.id,
                "chunk_index": c.chunk_index,
                "document_name": doc.file_name,
                "page_number": c.page_number,
                "slide_number": c.slide_number,
                "sheet_name": c.sheet_name,
                "section_heading": c.section_heading,
                "chunk_text": c.chunk_text,
                "token_count": c.token_count or 0,
                "embedding_status": c.embedding_status or "completed",
                "indexed_in_faiss": bool(c.indexed_in_faiss),
            }
            for c in rows
        ],
    }


@router.get("/{doc_id}/chunks/{chunk_id}")
def get_chunk(doc_id: int, chunk_id: int, user=Depends(current_user), db=Depends(get_db)):
    doc = owned(db, doc_id, user)
    c = db.get(Chunk, chunk_id)
    if not c or c.document_id != doc.id:
        raise HTTPException(404, "Chunk not found")
    return {
        "id": c.id,
        "chunk_index": c.chunk_index,
        "document_name": doc.file_name,
        "page_number": c.page_number,
        "slide_number": c.slide_number,
        "sheet_name": c.sheet_name,
        "section_heading": c.section_heading,
        "chunk_text": c.chunk_text,
        "token_count": c.token_count or 0,
        "embedding_status": c.embedding_status or "completed",
        "indexed_in_faiss": bool(c.indexed_in_faiss),
        "source_metadata": c.source_metadata,
    }


@router.post("/{doc_id}/reprocess")
def reprocess_document(doc_id: int, user=Depends(current_user), db=Depends(get_db)):
    doc = owned(db, doc_id, user)
    old_ids = list(db.scalars(select(Chunk.id).where(Chunk.document_id == doc.id)))
    if old_ids:
        rag.remove(user.id, old_ids)
        db.query(Chunk).filter(Chunk.document_id == doc.id).delete()
        db.commit()
    return view(process(db, doc, user.id))
