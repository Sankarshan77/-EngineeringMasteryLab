"""
SQLAlchemy ORM Models for Learning Progress & Interview Tracking.

Why these tables exist:
Instead of storing progress only in browser localStorage (which is lost if
browser data is cleared), we persist all learning activity in a local SQLite
database. Each table represents one clear concept:
1. TopicProgress: Tracks mastery, status, confidence, and spaced repetition per topic.
2. InterviewAttempt: Stores every interview answer and evaluation score.
3. ExplainItAttempt: Stores every "Explain It Yourself" teach-back evaluation.
4. DailyActivityLog: Tracks daily study activity to compute real learning streaks.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean

from app.database.connection import Base


def get_current_utc_time() -> datetime:
    """Return the current UTC timestamp (timezone-aware)."""
    return datetime.now(timezone.utc)


class TopicProgress(Base):
    """Stores learning state for a single curriculum topic."""

    __tablename__ = "topic_progress"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(String(120), unique=True, index=True, nullable=False)
    category = Column(String(80), index=True, nullable=False)
    # Status values: "not_started", "in_progress", "needs_revision", "completed"
    status = Column(String(40), default="not_started", nullable=False)
    # Confidence rating from 1 (low) to 5 (high)
    confidence_score = Column(Integer, default=1, nullable=False)
    # Recall quiz score from 0 to 100
    quiz_score = Column(Float, default=0.0, nullable=False)
    # Number of times the learner reviewed this topic
    review_count = Column(Integer, default=0, nullable=False)
    # Spaced repetition interval in days (1, 3, 7, 14...)
    next_review_days = Column(Integer, default=1, nullable=False)
    notes = Column(Text, default="", nullable=False)
    last_studied_at = Column(DateTime(timezone=True), default=get_current_utc_time)
    updated_at = Column(
        DateTime(timezone=True),
        default=get_current_utc_time,
        onupdate=get_current_utc_time,
    )


class InterviewAttempt(Base):
    """Stores a single attempt in the Interview Simulator."""

    __tablename__ = "interview_attempts"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(String(120), index=True, nullable=False)
    category = Column(String(80), index=True, nullable=False)
    difficulty = Column(String(40), nullable=False)
    user_answer = Column(Text, nullable=False)
    score_percent = Column(Float, nullable=False)
    matched_keywords = Column(Text, default="[]", nullable=False)
    missed_keywords = Column(Text, default="[]", nullable=False)
    feedback_summary = Column(Text, nullable=False)
    time_taken_seconds = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_current_utc_time)


class ExplainItAttempt(Base):
    """Stores a learner's 'Explain It Yourself' teach-back submission."""

    __tablename__ = "explain_it_attempts"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(String(120), index=True, nullable=False)
    topic_title = Column(String(200), nullable=False)
    learner_explanation = Column(Text, nullable=False)
    accuracy_score = Column(Float, nullable=False)
    clarity_score = Column(Float, nullable=False)
    completeness_score = Column(Float, nullable=False)
    overall_score = Column(Float, nullable=False)
    missing_concepts = Column(Text, default="[]", nullable=False)
    feedback_message = Column(Text, nullable=False)
    ready_for_interview = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_current_utc_time)


class DailyActivityLog(Base):
    """Tracks one row per calendar day (YYYY-MM-DD) when the user studies."""

    __tablename__ = "daily_activity_log"

    id = Column(Integer, primary_key=True, index=True)
    activity_date = Column(String(10), unique=True, index=True, nullable=False)
    actions_count = Column(Integer, default=1, nullable=False)
    minutes_spent = Column(Integer, default=5, nullable=False)
    created_at = Column(DateTime(timezone=True), default=get_current_utc_time)
