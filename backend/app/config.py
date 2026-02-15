"""Application configuration - loads from env, app_settings loaded at runtime."""
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


class Settings(BaseSettings):
    """Settings that must come from environment (DB connection)."""
    
    supabase_url: str = ""
    supabase_service_key: str = ""
    database_url: str = ""
    
    frontend_url: str = "http://localhost:3000"
    environment: str = "development"
    admin_email: Optional[str] = None

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache()
def get_settings() -> Settings:
    return Settings()
