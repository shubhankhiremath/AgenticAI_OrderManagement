from __future__ import annotations

import os
import shutil
from pathlib import Path

from sqlalchemy.engine import make_url

from backend.config import PROJECT_ROOT, get_settings


def prepare_serverless_database(seed_path: str | Path | None = None) -> None:
    settings = get_settings()
    database_url = make_url(settings.database_url)
    if database_url.get_backend_name() != "sqlite":
        return
    if not database_url.database:
        raise RuntimeError("Vercel SQLite deployment requires a database file path")

    target = Path(database_url.database)
    if not target.is_absolute():
        target = PROJECT_ROOT / target
    if os.name != "nt" and not target.is_relative_to(Path("/tmp")):
        target = Path("/tmp/olist.db")
        os.environ["DATABASE_URL"] = f"sqlite:////{target.as_posix().lstrip('/')}"
        get_settings.cache_clear()
    if target.exists() and target.stat().st_size:
        return

    seed = Path(seed_path or PROJECT_ROOT / "data" / "olist.db")
    if not seed.is_file():
        raise FileNotFoundError(
            "The Vercel seed database is missing. Ensure the Vercel build command "
            "ran and data/olist.db is included in the function bundle."
        )

    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(seed, target)
