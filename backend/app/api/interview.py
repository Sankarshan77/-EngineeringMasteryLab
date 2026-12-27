"""
Interview Simulator & Explain-It-Yourself API Routes.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_database_session
from app.models.progress import InterviewAttempt, ExplainItAttempt
from app.schemas.interview import (
    InterviewEvaluationRequest,
    InterviewEvaluationResponse,
    ExplainItEvaluationRequest,
    ExplainItEvaluationResponse,
)
from app.services.interview_evaluator import (
    evaluate_interview_answer,
    evaluate_explain_it_submission,
)

router = APIRouter(prefix="/interview", tags=["Interview & Explain-It"])


@router.post("/evaluate", response_model=InterviewEvaluationResponse)
def evaluate_interview(
    payload: InterviewEvaluationRequest,
    database: Session = Depends(get_database_session),
) -> InterviewEvaluationResponse:
    """Evaluate a submitted interview answer and save the attempt."""
    return evaluate_interview_answer(database=database, request=payload)


@router.get("/history")
def get_interview_history(
    database: Session = Depends(get_database_session),
) -> list[dict]:
    """Return the 20 most recent interview attempts."""
    attempts = (
        database.query(InterviewAttempt)
        .order_by(InterviewAttempt.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": item.id,
            "question_id": item.question_id,
            "category": item.category,
            "difficulty": item.difficulty,
            "score_percent": item.score_percent,
            "feedback_summary": item.feedback_summary,
            "created_at": item.created_at.isoformat() if item.created_at else None,
        }
        for item in attempts
    ]


@router.post("/explain-it", response_model=ExplainItEvaluationResponse)
def evaluate_explain_it(
    payload: ExplainItEvaluationRequest,
    database: Session = Depends(get_database_session),
) -> ExplainItEvaluationResponse:
    """Evaluate a learner's 'Explain It Yourself' teach-back explanation."""
    return evaluate_explain_it_submission(database=database, request=payload)


@router.get("/explain-it/history")
def get_explain_it_history(
    database: Session = Depends(get_database_session),
) -> list[dict]:
    """Return recent Explain-It-Yourself attempts."""
    attempts = (
        database.query(ExplainItAttempt)
        .order_by(ExplainItAttempt.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": item.id,
            "topic_id": item.topic_id,
            "topic_title": item.topic_title,
            "overall_score": item.overall_score,
            "ready_for_interview": item.ready_for_interview,
            "feedback_message": item.feedback_message,
            "created_at": item.created_at.isoformat() if item.created_at else None,
        }
        for item in attempts
    ]
