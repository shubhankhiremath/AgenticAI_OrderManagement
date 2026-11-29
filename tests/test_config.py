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
