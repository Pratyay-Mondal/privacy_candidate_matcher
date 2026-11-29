from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "DatenschutzMatch"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Ollama settings
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    DEFAULT_MODEL: str = "gemma4:latest"
    SUPPORTED_MODELS: List[str] = [
        "gemma4:latest",
        "gemma4",
        "qwen2.5:7b",
        "llama3.1:8b",
        "mistral-nemo",
    ]
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)

settings = Settings()
