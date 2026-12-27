"""Health check endpoint so the frontend and developer can verify the API is running."""

from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Return a simple status payload confirming the backend is healthy."""
    return {
        "status": "ok",
        "service": "Engineering Mastery Lab API",
    }
