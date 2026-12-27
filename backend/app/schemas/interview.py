"""
Pydantic Schemas for Interview Simulator and Explain-It-Yourself Mode.
"""

from datetime import datetime
from pydantic import BaseModel, Field


class InterviewEvaluationRequest(BaseModel):
    """Data submitted when a learner answers an interview question."""

    question_id: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=1, max_length=80)
    difficulty: str = Field(..., min_length=1, max_length=40)
    question_text: str = Field(..., min_length=1)
    user_answer: str = Field(..., min_length=1, max_length=6000)
    expected_keywords: list[str] = Field(default_factory=list)
    expected_answer: str = Field(..., min_length=1)
    time_taken_seconds: int = Field(default=0, ge=0)


class InterviewEvaluationResponse(BaseModel):
    """Detailed feedback returned after evaluating an interview answer."""

    score_percent: float
    matched_keywords: list[str]
    missed_keywords: list[str]
    strengths: list[str]
    what_you_missed: list[str]
    feedback_summary: str
    improved_answer: str
    created_at: datetime


class ExplainItEvaluationRequest(BaseModel):
    """Data submitted in the Explain-It-Yourself teach-back mode."""

    topic_id: str = Field(..., min_length=1, max_length=120)
    topic_title: str = Field(..., min_length=1, max_length=200)
    learner_explanation: str = Field(..., min_length=1, max_length=6000)
    required_concepts: list[str] = Field(default_factory=list)
    reference_explanation: str = Field(..., min_length=1)


class ExplainItEvaluationResponse(BaseModel):
    """Evaluation of how clearly and accurately the learner explained a topic."""

    accuracy_score: float
    clarity_score: float
    completeness_score: float
    overall_score: float
    covered_concepts: list[str]
    missing_concepts: list[str]
    ready_for_interview: bool
    feedback_message: str
    mental_model_tip: str
    created_at: datetime
