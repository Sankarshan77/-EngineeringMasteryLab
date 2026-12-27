"""
Progress & Dashboard API Routes.

Why this file exists:
Exposes HTTP endpoints for reading and saving topic progress and
fetching aggregated dashboard statistics from SQLite.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_database_session
from app.models.progress import TopicProgress
from app.schemas.progress import (
    TopicProgressUpdateRequest,
    TopicProgressResponse,
    DashboardSummaryResponse,
)
from app.services.progress_service import (
    upsert_topic_progress,
    build_dashboard_summary,
)

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.get("/topics", response_model=list[TopicProgressResponse])
def list_topic_progress(
    database: Session = Depends(get_database_session),
) -> list[TopicProgressResponse]:
    """Return all saved topic progress records."""
    records = database.query(TopicProgress).order_by(TopicProgress.topic_id).all()
    return [TopicProgressResponse.model_validate(record) for record in records]


@router.post("/topics", response_model=TopicProgressResponse)
def save_topic_progress(
    payload: TopicProgressUpdateRequest,
    database: Session = Depends(get_database_session),
) -> TopicProgressResponse:
    """Create or update progress for a single curriculum topic."""
    updated = upsert_topic_progress(database=database, request=payload)
    return TopicProgressResponse.model_validate(updated)


@router.get("/dashboard", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    database: Session = Depends(get_database_session),
) -> DashboardSummaryResponse:
    """Return aggregated dashboard metrics, weak topics, and revision schedule."""
    return build_dashboard_summary(database=database)
