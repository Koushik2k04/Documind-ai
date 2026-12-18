from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: str
    jwt_secret: str = Field(min_length=32)
    gemini_api_key: str
    gemini_model: str
    soffice_path: str = "soffice"
    max_file_mb: int = 20
    min_score: float = 0.45
    chunk_size: int = 800
    chunk_overlap: int = 120
    min_chunk_size: int = 100
    max_chunk_size: int = 1000
    embedding_model: str = "BAAI/bge-small-en-v1.5"

settings = Settings()
