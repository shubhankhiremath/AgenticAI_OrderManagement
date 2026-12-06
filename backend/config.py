from functools import lru_cache
import os
from pathlib import Path
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    database_url: str = (
        "sqlite:////tmp/olist.db"
        if os.getenv("VERCEL") == "1"
        else f"sqlite:///{(PROJECT_ROOT / 'data' / 'olist.db').as_posix()}"
    )
    chroma_path: str = str(PROJECT_ROOT / "data" / "chroma")
    dataset_dir: str = str(PROJECT_ROOT / "dataset")
    knowledge_base_dir: str = str(PROJECT_ROOT / "knowledge_base")
    # Historical dataset "today" for open-order exception rules (demo only).
    dataset_as_of_date: str = "2018-10-17"
    long_delivery_days: int = 30
    agent_recursion_limit: int = 12
    log_level: str = "INFO"
    # Frontend/CORS configuration. Space- or comma-separated list; FRONTEND_URL is
    # always appended.
    frontend_url: str = ""
    cors_origins: str = ""
    policy_retriever: Literal["chroma", "keyword"] = (
        "keyword" if os.getenv("VERCEL") == "1" else "chroma"
    )

    def cors_allow_origins(self) -> list[str]:
        defaults = {"http://localhost:5173", "http://127.0.0.1:5173"}
        parts: list[str] = []
        if self.cors_origins:
            parts.extend(
                [s.strip() for s in self.cors_origins.replace(",", " ").split() if s.strip()]
            )
        if self.frontend_url:
            parts.append(self.frontend_url.strip())
        merged = set(defaults)
        for p in parts:
            # strip trailing slash so N proxied-origin formats all work
            merged.add(p.rstrip("/"))
        return sorted(merged)


@lru_cache
def get_settings() -> Settings:
    return Settings()
