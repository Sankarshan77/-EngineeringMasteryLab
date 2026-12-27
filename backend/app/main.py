"""
FastAPI Application Entry Point.

Why this file exists:
This is the starting point for the backend server. It:
1. Creates the FastAPI app instance.
2. Configures CORS middleware so the React frontend can talk to this API.
3. Initializes the SQLite database tables on startup.
4. Registers all route groups (health, progress, sandboxes, interview).
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.connection import create_all_database_tables
from app.api import health, progress, sandbox, interview


@asynccontextmanager
async def application_lifespan(_app: FastAPI):
    """Run startup tasks before serving requests."""
    create_all_database_tables()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=application_lifespan,
)

# Enable Cross-Origin Resource Sharing (CORS) for the local React dev server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all API routers under /api so frontend requests are cleanly separated.
app.include_router(health.router, prefix="/api")
app.include_router(progress.router, prefix="/api")
app.include_router(sandbox.router, prefix="/api")
app.include_router(interview.router, prefix="/api")
