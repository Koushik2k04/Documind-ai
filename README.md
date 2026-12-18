# 🧠 DocuMind AI

### Multi-Format Intelligent AI Document Chatbot using Generative AI and RAG Architecture

DocuMind AI is a full-stack AI-powered document chatbot that allows users to upload documents in multiple formats and interact with their content using natural language.

Powered by **Retrieval-Augmented Generation (RAG)**, Sentence Transformers, FAISS, and Google Gemini, the application retrieves relevant document information and generates context-aware answers with source references.

---

## 🚀 Key Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication (`PyJWT` + Argon2 password hashing).
- Protected application routes.
- User-specific document access and ownership validation.
- Password reset functionality (`/api/auth/forgot-password`).

### 2. Multi-Format Document Processing

| Category | Supported Formats |
|---|---|
| Documents | PDF, DOCX, DOC, TXT, MD, RTF |
| Spreadsheets | XLSX, XLS, CSV |
| Presentations | PPTX, PPT |

*(Legacy `.doc`, `.xls`, and `.ppt` formats are converted via LibreOffice `soffice` when configured.)*

### 3. Intelligent Document Processing
- Automated text extraction with source metadata preservation.
- Token-aware text chunking using `RecursiveCharacterTextSplitter`.
- Configurable chunk size and overlap.
- Stage-level processing status tracking (`extracting`, `chunking`, `embedding`, `completed`, `failed`).
- Persistent chunk storage in relational database (`document_chunks`).

### 4. Semantic Search
- Sentence Transformer embeddings (`BAAI/bge-small-en-v1.5`).
- 384-dimensional vector representations.
- FAISS similarity search (`IndexIDMap2(IndexFlatIP)`).
- Persistent per-user vector indexing.
- User-specific and document-specific retrieval filtering.

### 5. AI-Powered Document Chat
- Ask natural-language questions about selected completed documents.
- Generate context-aware answers using Google Gemini (`google-genai`).
- Retrieve relevant document chunks with similarity threshold filtering.
- Display source references (page numbers, slide numbers, sheet names, or section headings).
- Maintain conversation history in `conversations` and `chat_messages`.

### 6. Document Management & Inspection
- Multi-file drag-and-drop upload with progress tracking.
- Document search and category/status filtering.
- Document Processing Details modal with stage statuses and token statistics.
- Paginated individual chunk explorer with search and copy.
- Safe document reprocessing and deletion (including FAISS vector removal).

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3, React Router DOM |
| UI & Animation | Framer Motion, Lucide React |
| API Communication | Axios |
| Backend | Python, FastAPI, Uvicorn |
| Database | MySQL (`PyMySQL`) / SQLite (local dev) |
| ORM | SQLAlchemy |
| Validation | Pydantic, `pydantic-settings`, `email-validator` |
| Authentication | `PyJWT`, `argon2-cffi` |
| Generative AI | Google Gemini API (`google-genai`) |
| AI Framework | LangChain (`langchain-text-splitters`) |
| Embedding Model | `BAAI/bge-small-en-v1.5` (`sentence-transformers`) |
| Vector Database | FAISS (`faiss-cpu`) |
| Document Processing | PyMuPDF (`pymupdf`), `python-docx`, `python-pptx`, `openpyxl`, `xlrd`, `pandas`, `striprtf`, `charset-normalizer` |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[User] --> FE[React.js Frontend]
    FE --> BE[FastAPI Backend]

    subgraph Ingestion Pipeline
        BE --> UP[Document Upload & Validation]
        UP --> EX[Text Extraction & Metadata]
        EX --> CH[Token-Aware Chunking]
        CH --> DB[(MySQL / SQLite)]
        CH --> EM[Sentence Transformer Embeddings]
        EM --> FA[(FAISS Vector Index)]
    end

    subgraph Question Answering Pipeline
        BE --> QE[Question Embedding]
        QE --> SR[FAISS Similarity Search]
        FA --> SR
        SR --> CTX[Filtered Context + Metadata]
        CTX --> GM[Google Gemini API]
        GM --> ANS[Answer + Source Citations]
        ANS --> FE
    end
```

---

## 🧩 RAG Implementation

### Document Ingestion Pipeline

**Step 1: Document Upload**  
The user uploads one or more supported documents through the React interface (`POST /api/documents/upload`).

**Step 2: Text Extraction**  
The FastAPI backend extracts document content and preserves available metadata:
- Page numbers (`.pdf`)
- Slide numbers (`.pptx`, `.ppt`)
- Sheet names (`.xlsx`, `.xls`)
- Section headings (`.docx`, `.doc`)
- Document names and identifiers

**Step 3: Intelligent Chunking**  
Extracted text is divided into smaller chunks using LangChain's `RecursiveCharacterTextSplitter` with token-aware sizing (`model.tokenizer`):

| Parameter | Configuration |
|---|---:|
| Chunk Size | 800 tokens |
| Chunk Overlap | 120 tokens |
| Minimum Chunk Size | 100 tokens |
| Maximum Chunk Size | 1000 tokens |

**Step 4: Embedding Generation**  
Each document chunk is converted into a 384-dimensional normalized vector using `BAAI/bge-small-en-v1.5`.

**Step 5: Vector Indexing**  
Generated embeddings are stored in per-user FAISS indexes using `IndexIDMap2(IndexFlatIP)`, mapping each FAISS vector ID directly to its database `Chunk.id`.

### Question Answering Pipeline

```mermaid
flowchart LR
    Q[User Question] --> V[Validate Ownership & Completed Docs]
    V --> E[Embed Question]
    E --> S[FAISS Search + Threshold Filter]
    S --> C[Build Numbered Context]
    C --> G[Gemini API with Exponential Backoff]
    G --> R[Answer + Source References]
```

1. User submits a natural-language question (`POST /api/chat/ask`).
2. Backend validates the request, user ownership, and that selected documents have `completed` status.
3. The question is converted into an embedding and searched against the user's FAISS index.
4. Retrieved chunks are filtered by `MIN_SCORE` (`0.45` default) and formatted with source metadata.
5. Gemini receives the question, conversation history, and retrieved context (with 3-attempt exponential backoff for transient `503`/`429` errors).
6. The frontend displays the response with source references.

---

## 📁 Project Structure

```text
ai-document-chatbot/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── documents.py
│   │   │   └── chat.py
│   │   └── services/
│   │       ├── document_extraction_service.py
│   │       ├── chunking_service.py
│   │       └── rag_service.py
│   ├── tests/
│   │   └── test_pipeline.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   ├── .env.example
│   └── .env
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites
- Python 3.10 or later
- Node.js and npm
- MySQL Server (or SQLite for local development)
- Google Gemini API key (from Google AI Studio)
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ai-document-chatbot
```

*(Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.)*

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows:** `venv\Scripts\activate`
- **Linux/macOS:** `source venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Backend Environment Variables

Create `backend/.env` (never commit `.env` to version control):

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/documind_ai
JWT_SECRET=YOUR_SECURE_SECRET_AT_LEAST_32_CHARS
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.5-flash-lite
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
CHUNK_SIZE=800
CHUNK_OVERLAP=120
MIN_CHUNK_SIZE=100
MAX_CHUNK_SIZE=1000
SOFFICE_PATH=C:\Program Files\LibreOffice\program\soffice.exe
```

### 4. Create the MySQL Database

```sql
CREATE DATABASE documind_ai;
```

The backend automatically initializes and migrates tables on startup via `migrate_schema()` in `backend/app/database.py`.

### 5. Start the Backend

```bash
uvicorn app.main:app --reload
```

- Backend URL: `http://127.0.0.1:8000`
- Interactive API Docs: `http://127.0.0.1:8000/docs`

### 6. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend development server:

```bash
npm run dev
```

---

## 🔌 API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user and return JWT |
| GET | `/api/auth/me` | Get current authenticated user |
| POST | `/api/auth/logout` | Invalidate current user tokens |
| POST | `/api/auth/forgot-password` | Reset user password |

### Document APIs (Authenticated)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload and process documents |
| GET | `/api/documents` | List user's uploaded documents |
| GET | `/api/documents/{doc_id}` | Get document status and metadata |
| DELETE | `/api/documents/{doc_id}` | Delete document, chunks, and FAISS vectors |
| GET | `/api/documents/{doc_id}/processing-details` | Get stage statuses, chunking, and embedding stats |
| GET | `/api/documents/{doc_id}/chunks` | Paginated chunk explorer with search and filters |
| GET | `/api/documents/{doc_id}/chunks/{chunk_id}` | Get individual chunk details |
| POST | `/api/documents/{doc_id}/reprocess` | Reprocess document safely without duplicates |

### Chat API (Authenticated)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/ask` | Ask a question using RAG and Gemini |

---

## 🗄️ Database Design

| Table | Purpose |
|---|---|
| `users` | Stores registered user accounts and `token_version` |
| `documents` | Stores uploaded document metadata and pipeline stage statuses |
| `document_chunks` | Stores extracted text chunks, token counts, and source metadata |
| `conversations` | Stores chat conversation threads |
| `chat_messages` | Stores user questions, AI responses, and source citations |

### Vector Storage (FAISS)
- **Embedding model:** `BAAI/bge-small-en-v1.5` (384 dimensions)
- **Index type:** `IndexIDMap2(IndexFlatIP)` stored per user in `backend/faiss_indexes/`
- **Mapping:** FAISS vector IDs map 1-to-1 to `document_chunks.id`

---

## 🧪 Testing

Run the backend test suite:

```bash
cd backend
python -m pytest -v
```

*(Latest verified run: `4 passed` in `backend/tests/test_pipeline.py`, covering token-aware chunking, metadata preservation, 384-d embeddings, FAISS indexing/mapping, user isolation, vector deletion, and Gemini retry handling.)*

---

## 🔐 Security Considerations
- JWT-based authentication with `token_version` invalidation on logout and password reset.
- Argon2 password hashing (`argon2-cffi`).
- Strict user ownership checks on all document, chunk, and chat endpoints.
- Backend-only Gemini API key storage via `.env`.
- Safe file validation (extension, size, content signature, and ZIP expansion checks).

---

## 🔮 Future Enhancements
- Streaming AI responses.
- Email/OTP verification for password resets.
- Hybrid keyword + vector search and chunk reranking.
- Analytics dashboard and cloud deployment.

---

## 🎯 Learning Outcomes
- Full-stack application development with React and FastAPI.
- Relational database modeling with SQLAlchemy.
- JWT authentication and Argon2 password security.
- Multi-format document parsing and token-aware chunking.
- Vector embeddings, FAISS similarity search, and RAG prompt engineering.

---

## 👨‍💻 Project Information

- **Project Name:** DocuMind AI
- **Project Type:** Full-Stack Generative AI Application
- **Architecture:** Retrieval-Augmented Generation (RAG)
- **Frontend:** React.js
- **Backend:** Python, FastAPI
- **Database:** MySQL / SQLite
- **Vector Database:** FAISS
- **LLM:** Google Gemini
- **Embedding Model:** `BAAI/bge-small-en-v1.5`

⭐ If you find this project interesting, consider giving the repository a star!
