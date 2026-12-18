from types import SimpleNamespace
import pytest
from app.services import rag_service as rag
from app.services.chunking_service import chunk_parts, count_tokens


def test_chunking_preserves_metadata_and_overlap():
    long_text = " ".join(f"sentence{i} about neural networks and LSTM memory." for i in range(250))
    parts = [{"text": long_text, "page_number": None, "slide_number": 3, "sheet_name": None, "section_heading": "LSTM"}]
    chunks = chunk_parts(parts, rag.model.tokenizer)
    assert len(chunks) >= 2
    for c in chunks:
        assert c["slide_number"] == 3
        assert c["section_heading"] == "LSTM"
        assert c["token_count"] > 0
        assert count_tokens(c["text"], rag.model.tokenizer) == c["token_count"]


def test_embedding_dimensions_and_faiss_roundtrip(tmp_path, monkeypatch):
    monkeypatch.setattr(rag, "index_file", lambda uid: tmp_path / f"user_{uid}.index")
    texts = ["LSTM stands for Long Short-Term Memory.", "The forget gate decides what to discard."]
    ids = [101, 102]
    vecs = rag.embed(texts)
    assert vecs.shape == (2, 384)

    rag.add(42, ids, texts)
    index = rag.load(42)
    assert index.ntotal == 2

    # Document-restricted retrieval
    hits_doc1 = rag.search(42, "What is LSTM?", {101})
    assert hits_doc1 == [101]

    # User isolation
    assert rag.search(99, "What is LSTM?", {101, 102}) == []

    # Persistence after reload
    reloaded = rag.load(42)
    assert reloaded.ntotal == 2

    # Deletion removes vector
    rag.remove(42, [101])
    assert rag.load(42).ntotal == 1


def test_gemini_retries_on_503_and_succeeds(monkeypatch):
    calls = {"count": 0}
    monkeypatch.setattr(rag.time, "sleep", lambda _: None)

    def fake_generate_content(**kwargs):
        calls["count"] += 1
        if calls["count"] < 3:
            raise RuntimeError("503 UNAVAILABLE")
        return SimpleNamespace(text="Recovered answer [1].")

    monkeypatch.setattr(rag.client.models, "generate_content", fake_generate_content)
    res = rag.answer("What is LSTM?", "[1] LSTM", "")
    assert res == "Recovered answer [1]."
    assert calls["count"] == 3


def test_gemini_does_not_retry_permanent_error(monkeypatch):
    calls = {"count": 0}
    monkeypatch.setattr(rag.time, "sleep", lambda _: None)

    def fake_generate_content(**kwargs):
        calls["count"] += 1
        raise RuntimeError("401 API_KEY_INVALID")

    monkeypatch.setattr(rag.client.models, "generate_content", fake_generate_content)
    with pytest.raises(RuntimeError, match="401"):
        rag.answer("What is LSTM?", "[1] LSTM", "")
    assert calls["count"] == 1
