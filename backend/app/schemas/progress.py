"""
Pydantic Schemas for Learning Progress and Dashboard Metrics.

Why these schemas exist:
Pydantic validates incoming JSON from the frontend before our service
functions run, and formats outgoing responses into predictable JSON shapes.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class TopicProgressUpdateRequest(BaseModel):
    """Data sent by the frontend when a learner updates topic progress."""

    topic_id: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=1, max_length=80)
    status: str = Field(
        ...,
        pattern="^(not_started|in_progress|needs_revision|completed)$",
    )
    confidence_score: int = Field(default=3, ge=1, le=5)
    quiz_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    notes: Optional[str] = Field(default=None, max_length=5000)


class TopicProgressResponse(BaseModel):
    """Formatted topic progress returned to the frontend."""

    topic_id: str
    category: str
    status: str
    confidence_score: int
    quiz_score: float
    review_count: int
    next_review_days: int
    notes: str
    last_studied_at: datetime

    model_config = {"from_attributes": True}


class CategorySummary(BaseModel):
    """Aggregated progress for a single subject category."""

    category: str
    total_tracked: int
    completed_count: int
    needs_revision_count: int
    average_confidence: float
    average_quiz_score: float


class DashboardSummaryResponse(BaseModel):
    """Complete summary shown on the Learning Dashboard."""

    total_topics_tracked: int
    completed_topics: int
    in_progress_topics: int
    needs_revision_topics: int
    current_streak_days: int
    interview_readiness_score: float
    average_quiz_score: float
    total_interview_attempts: int
    total_explain_attempts: int
    category_summaries: list[CategorySummary]
    weak_topics: list[TopicProgressResponse]
    due_for_revision: list[TopicProgressResponse]
