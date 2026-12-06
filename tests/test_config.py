from backend.config import Settings


def test_cors_origins_include_render_frontend_and_custom_domain():
    settings = Settings(
        _env_file=None,
        frontend_url="https://orderops.netlify.app/",
        cors_origins="https://orders.example.com, https://preview.example.com",
    )

    allowed_origins = settings.cors_allow_origins()

    assert "https://orderops.netlify.app" in allowed_origins
    assert "https://orders.example.com" in allowed_origins
    assert "https://preview.example.com" in allowed_origins


def test_vercel_runtime_copies_seed_database_to_temporary_storage(tmp_path, monkeypatch):
    from backend.config import get_settings
    from backend.vercel_runtime import prepare_serverless_database

    seed = tmp_path / "seed.db"
    seed.write_bytes(b"seed-database")
    target = tmp_path / "runtime.db"
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{target.as_posix()}")
    get_settings.cache_clear()
    try:
        prepare_serverless_database(seed)
        assert target.read_bytes() == b"seed-database"
    finally:
        get_settings.cache_clear()
