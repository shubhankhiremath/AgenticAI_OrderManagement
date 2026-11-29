from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.api.routes import router
from backend.config import get_settings
from backend.logging_setup import configure_logging, get_logger

configure_logging()
logger = get_logger("app")
_settings = get_settings()
logger.info(
    "startup cors_origins=%s",
    _settings.cors_allow_origins(),
)

app = FastAPI(title="OrderOps AI Backend", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings.cors_allow_origins(),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)

@app.get("/health")
def health():
    return {"status": "ok"}


_frontend_dist = Path(__file__).resolve().parents[1] / "frontend" / "dist"
_frontend_assets = _frontend_dist / "assets"
if _frontend_assets.is_dir():
    app.mount("/assets", StaticFiles(directory=_frontend_assets), name="assets")

    @app.get("/{frontend_path:path}", include_in_schema=False)
    def serve_frontend(frontend_path: str):
        if frontend_path == "api" or frontend_path.startswith("api/"):
            return JSONResponse(status_code=404, content={"detail": "Not Found"})

        dist_root = _frontend_dist.resolve()
        requested_file = (dist_root / frontend_path).resolve()
        if requested_file.is_relative_to(dist_root) and requested_file.is_file():
            return FileResponse(requested_file)
        return FileResponse(dist_root / "index.html")

@app.exception_handler(Exception)
def unhandled_error(_request: Request, exc: Exception):
    logger.exception("unhandled_error %s", type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred."},
    )
