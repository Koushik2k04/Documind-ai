import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from .routes import auth, chat, documents

app = FastAPI(title="AI Document Chatbot")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])
for r in (auth, documents, chat):
    app.include_router(r.router)

@app.exception_handler(SQLAlchemyError)
def database_error(request: Request, exc: SQLAlchemyError):
    logging.error("Database error", exc_info=exc)
    return JSONResponse({"detail": "Database unavailable"}, status_code=503)
