from __future__ import annotations

from pathlib import Path
from threading import Lock

from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from backend.config import get_settings

_state_lock = Lock()


def make_engine(database_url: str | None = None):
    url = database_url or get_settings().database_url
    connect_args = {}
    parsed_url = make_url(url)
    if parsed_url.get_backend_name() == "sqlite":
        connect_args["check_same_thread"] = False
        if parsed_url.database and parsed_url.database != ":memory:":
            Path(parsed_url.database).expanduser().resolve().parent.mkdir(
                parents=True, exist_ok=True
            )
    return create_engine(url, connect_args=connect_args, future=True)


_engine = make_engine()
_SessionLocal = sessionmaker(bind=_engine, autoflush=False, autocommit=False, future=True)


def _set_state(new_engine) -> None:
    global _engine, _SessionLocal
    _engine = new_engine
    _SessionLocal = sessionmaker(bind=new_engine, autoflush=False, autocommit=False, future=True)


def configure_engine(database_url: str):
    with _state_lock:
        new_engine = make_engine(database_url)
        _set_state(new_engine)
        return new_engine


def __getattr__(name: str):
    if name == "engine":
        return _engine
    if name == "SessionLocal":
        return _SessionLocal
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


def get_session():
    session = _SessionLocal()
    try:
        yield session
    finally:
        session.close()


def init_db(bind=None) -> None:
    from backend.database.base import Base
    from backend.database import models  # noqa: F401

    Base.metadata.create_all(bind or _engine)
