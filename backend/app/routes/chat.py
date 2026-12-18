import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from ..database import Chunk, Conversation, Document, Message, get_db
from ..services import rag_service as rag
from .auth import current_user

router = APIRouter(prefix="/api/chat")

class Ask(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    document_ids: list[int] = Field(min_length=1, max_length=20)
    conversation_id: int | None = None

@router.post("/ask")
def ask(body: Ask, user=Depends(current_user), db=Depends(get_db)):
    question = body.question.strip()
    if not question: raise HTTPException(422, "Enter a question")
    rows = db.execute(select(Chunk, Document.file_name).join(Document).where(
        Document.user_id == user.id, Document.id.in_(body.document_ids),
        Document.processing_status == "completed")).all()
    if not rows: raise HTTPException(404, "No processed documents selected")
    chunks = {c.id: (c, name) for c, name in rows}
    conv = db.get(Conversation, body.conversation_id) if body.conversation_id else None
    if body.conversation_id and (not conv or conv.user_id != user.id):
        raise HTTPException(404, "Conversation not found")
    past = [] if not conv else list(db.scalars(select(Message).where(
        Message.conversation_id == conv.id).order_by(Message.id.desc()).limit(6)))[::-1]
    previous = next((m.message for m in reversed(past) if m.role == "user"), "")
    ids = rag.search(user.id, f"{previous} {question}".strip(), set(chunks))
    logging.info("Chat ask: user_id=%s document_ids=%s retrieved_chunks=%d", user.id, body.document_ids, len(ids))
    sources, context = [], []
    for n, i in enumerate(ids, 1):
        c, name = chunks[i]
        where = (f"page {c.page_number}" if c.page_number else
                 f"slide {c.slide_number}" if c.slide_number else
                 f"sheet {c.sheet_name}" if c.sheet_name else c.section_heading or f"part {c.chunk_index + 1}")
        sources.append({"number": n, "document": name, "location": where})
        context.append(f"[{n}] {name}, {where}\n{c.chunk_text}")
    logging.info("Retrieved metadata: %s", sources)
    if not ids:
        reply = "The selected documents do not contain sufficient information."
    else:
        try:
            reply = rag.answer(question, "\n\n".join(context),
                               "\n".join(f"{m.role}: {m.message}" for m in past))
        except Exception as exc:
            err_str = str(exc)
            logging.exception("Gemini request failed: %s", err_str)
            if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                raise HTTPException(429, "Gemini API quota or rate limit exceeded. Please wait and try again.")
            if "401" in err_str or "403" in err_str or "API_KEY_INVALID" in err_str:
                raise HTTPException(502, "Invalid Gemini API key or unauthorized access.")
            if "404" in err_str or "NOT_FOUND" in err_str:
                raise HTTPException(502, "Configured Gemini model is not available.")
            raise HTTPException(502, "The AI service is temporarily unavailable. Please try again.")
    if not conv:
        conv = Conversation(user_id=user.id, title=question[:255])
        db.add(conv)
        db.flush()
    db.add(Message(conversation_id=conv.id, role="user", message=question))
    db.flush()
    db.add(Message(conversation_id=conv.id, role="assistant", message=reply, sources=sources))
    db.commit()
    return {"answer": reply, "sources": sources, "conversation_id": conv.id}


@router.get("/conversations")
def list_conversations(user=Depends(current_user), db=Depends(get_db)):
    convs = list(
        db.scalars(
            select(Conversation)
            .where(Conversation.user_id == user.id)
            .order_by(Conversation.id.desc())
        )
    )
    return [
        {
            "id": c.id,
            "title": c.title or "Untitled Conversation",
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in convs
    ]


@router.get("/conversations/{conv_id}")
def get_conversation(conv_id: int, user=Depends(current_user), db=Depends(get_db)):
    conv = db.get(Conversation, conv_id)
    if not conv or conv.user_id != user.id:
        raise HTTPException(404, "Conversation not found")
    msgs = list(
        db.scalars(
            select(Message)
            .where(Message.conversation_id == conv.id)
            .order_by(Message.id)
        )
    )
    return {
        "id": conv.id,
        "title": conv.title or "Untitled Conversation",
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "message": m.message,
                "sources": m.sources or [],
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in msgs
        ],
    }


@router.delete("/conversations/{conv_id}", status_code=204)
def delete_conversation(conv_id: int, user=Depends(current_user), db=Depends(get_db)):
    conv = db.get(Conversation, conv_id)
    if not conv or conv.user_id != user.id:
        raise HTTPException(404, "Conversation not found")
    db.query(Message).filter(Message.conversation_id == conv.id).delete()
    db.delete(conv)
    db.commit()
