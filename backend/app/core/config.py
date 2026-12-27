"""
Application Configuration Module.

Why this file exists:
Keeping all configuration values (like database paths and CORS origins)
in one place makes the application easier to understand and update
without hunting through multiple files.
"""

from pathlib import Path
from pydantic_settings import BaseSettings


# Resolve the root directory of the backend folder so database files
# are always stored in a predictable local path regardless of where
# the server command is launched from.
BACKEND_ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DEFAULT_DATABASE_PATH = BACKEND_ROOT_DIR / "engineering_mastery_lab.db"


class ApplicationSettings(BaseSettings):
    """Central settings for the Engineering Mastery Lab backend."""

    app_name: str = "Engineering Mastery Lab API"
    app_version: str = "1.0.0"
    database_url: str = f"sqlite:///{DEFAULT_DATABASE_PATH.as_posix()}"

    # Allow the local Vite development server to call this API.
    # We list explicit origins instead of "*" so the CORS behavior
    # matches real-world production security practices.
    allowed_cors_origins: list[str] = [
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]


settings = ApplicationSettings()
