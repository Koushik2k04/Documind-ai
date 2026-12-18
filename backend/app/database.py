from sqlalchemy import JSON, ForeignKey, create_engine, func, inspect, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker
from .config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
Session = sessionmaker(engine, expire_on_commit=False)

def get_db():
    with Session() as db:
        yield db

class Base(DeclarativeBase): pass

class Row:
    id: Mapped[int] = mapped_column(primary_key=True)
    created_at = mapped_column(server_default=func.now(), type_=__import__("sqlalchemy").DateTime)

class User(Row, Base):
    __tablename__ = "users"
    full_name: Mapped[str]
    username: Mapped[str]
    email: Mapped[str]
    password_hash: Mapped[str]
    token_version: Mapped[int] = mapped_column(default=0)

class Document(Row, Base):
    __tablename__ = "documents"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    file_name: Mapped[str]
    file_type: Mapped[str]
    file_path: Mapped[str]
    file_size: Mapped[int]
    processing_status: Mapped[str]
    error_message: Mapped[str | None]
    extracted_text_length: Mapped[int | None] = mapped_column(default=0)
    unit_count: Mapped[int | None] = mapped_column(default=0)
    extraction_status: Mapped[str | None] = mapped_column(default="pending")
    chunking_status: Mapped[str | None] = mapped_column(default="pending")
    embedding_status: Mapped[str | None] = mapped_column(default="pending")
    indexing_status: Mapped[str | None] = mapped_column(default="pending")
    failed_stage: Mapped[str | None]

class Chunk(Row, Base):
    __tablename__ = "document_chunks"
    document_id: Mapped[int] = mapped_column(ForeignKey("documents.id"))
    chunk_index: Mapped[int]
    chunk_text: Mapped[str]
    page_number: Mapped[int | None]
    slide_number: Mapped[int | None]
    sheet_name: Mapped[str | None]
    section_heading: Mapped[str | None]
    token_count: Mapped[int | None] = mapped_column(default=0)
    embedding_status: Mapped[str | None] = mapped_column(default="pending")
    indexed_in_faiss: Mapped[bool | None] = mapped_column(default=False)
    source_metadata = mapped_column(JSON, nullable=True)


def migrate_schema():
    """Add new columns to existing tables if they don't exist yet."""
    Base.metadata.create_all(engine)
    inspector = inspect(engine)
    migrations = {
        "documents": [
            ("extracted_text_length", "INTEGER DEFAULT 0"),
            ("unit_count", "INTEGER DEFAULT 0"),
            ("extraction_status", "VARCHAR(50) DEFAULT 'pending'"),
            ("chunking_status", "VARCHAR(50) DEFAULT 'pending'"),
            ("embedding_status", "VARCHAR(50) DEFAULT 'pending'"),
            ("indexing_status", "VARCHAR(50) DEFAULT 'pending'"),
            ("failed_stage", "VARCHAR(50)"),
        ],
        "document_chunks": [
            ("token_count", "INTEGER DEFAULT 0"),
            ("embedding_status", "VARCHAR(50) DEFAULT 'pending'"),
            ("indexed_in_faiss", "BOOLEAN DEFAULT 0"),
            ("source_metadata", "JSON"),
        ],
    }
    with engine.begin() as conn:
        for table, cols in migrations.items():
            if not inspector.has_table(table):
                continue
            existing = {c["name"] for c in inspector.get_columns(table)}
            for col_name, col_def in cols:
                if col_name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_def}"))


migrate_schema()

class Conversation(Row, Base):
    __tablename__ = "conversations"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str | None]

class Message(Row, Base):
    __tablename__ = "chat_messages"
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))
    role: Mapped[str]
    message: Mapped[str]
    sources = mapped_column(JSON, nullable=True)
