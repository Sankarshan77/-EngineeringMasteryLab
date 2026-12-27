"""
Interview Answer & Explain-It-Yourself Evaluator Service.

Why this file exists:
Because the platform must work 100% locally without paid AI APIs, this service
uses a transparent, deterministic concept-coverage and explanation-quality
evaluator. It checks:
1. Which expected technical concepts/keywords the learner explained.
2. Whether the answer is too brief (memorized one-liner) vs well-explained.
3. Which important concepts were missed, so the learner gets actionable feedback.
"""

from datetime import datetime, timezone
import json
from sqlalchemy.orm import Session

from app.models.progress import InterviewAttempt, ExplainItAttempt
from app.schemas.interview import (
    InterviewEvaluationRequest,
    InterviewEvaluationResponse,
    ExplainItEvaluationRequest,
    ExplainItEvaluationResponse,
)
from app.services.progress_service import record_daily_activity


def evaluate_interview_answer(
    database: Session,
    request: InterviewEvaluationRequest,
) -> InterviewEvaluationResponse:
    """Evaluate a learner's interview answer and persist the attempt."""
    normalized_answer = request.user_answer.lower()
    word_count = len(request.user_answer.split())

    matched_keywords: list[str] = []
    missed_keywords: list[str] = []

    for keyword in request.expected_keywords:
        if keyword.lower() in normalized_answer:
            matched_keywords.append(keyword)
        else:
            missed_keywords.append(keyword)

    total_keywords = len(request.expected_keywords)
    if total_keywords > 0:
        keyword_ratio = len(matched_keywords) / total_keywords
    else:
        keyword_ratio = 1.0 if word_count >= 15 else 0.4

    # Reward clear explanations (not just keyword stuffing) by factoring in
    # whether the learner wrote a coherent multi-sentence explanation.
    depth_bonus = min(1.0, word_count / 35.0)
    raw_score = (keyword_ratio * 75.0) + (depth_bonus * 25.0)
    score_percent = round(min(100.0, raw_score), 1)

    strengths: list[str] = []
    if matched_keywords:
        strengths.append(
            f"You correctly covered key concepts: {', '.join(matched_keywords)}."
        )
    if word_count >= 25:
        strengths.append("Good explanation depth with clear reasoning.")

    what_you_missed: list[str] = []
    if missed_keywords:
        what_you_missed.append(
            f"Try to also mention: {', '.join(missed_keywords)}."
        )
    if word_count < 15:
        what_you_missed.append(
            "Your answer is quite short. In interviews, explain 'why' and give a concrete example."
        )

    if score_percent >= 80:
        feedback_summary = "Strong interview-ready answer! You explained the core mechanics clearly."
    elif score_percent >= 55:
        feedback_summary = "Solid foundation, but adding the missing technical terms and a concrete example will make it interview-ready."
    else:
        feedback_summary = "Good attempt! Review the expected answer below to build a stronger mental model of how it works internally."

    now = datetime.now(timezone.utc)
    attempt = InterviewAttempt(
        question_id=request.question_id,
        category=request.category,
        difficulty=request.difficulty,
        user_answer=request.user_answer,
        score_percent=score_percent,
        matched_keywords=json.dumps(matched_keywords),
        missed_keywords=json.dumps(missed_keywords),
        feedback_summary=feedback_summary,
        time_taken_seconds=request.time_taken_seconds,
        created_at=now,
    )
    database.add(attempt)
    database.commit()
    record_daily_activity(database, minutes_spent=5)

    return InterviewEvaluationResponse(
        score_percent=score_percent,
        matched_keywords=matched_keywords,
        missed_keywords=missed_keywords,
        strengths=strengths,
        what_you_missed=what_you_missed,
        feedback_summary=feedback_summary,
        improved_answer=request.expected_answer,
        created_at=now,
    )


def evaluate_explain_it_submission(
    database: Session,
    request: ExplainItEvaluationRequest,
) -> ExplainItEvaluationResponse:
    """Evaluate a learner's 'Explain It Yourself' teach-back response."""
    normalized_text = request.learner_explanation.lower()
    word_count = len(request.learner_explanation.split())

    covered: list[str] = []
    missing: list[str] = []

    for concept in request.required_concepts:
        if concept.lower() in normalized_text:
            covered.append(concept)
        else:
            missing.append(concept)

    total_concepts = len(request.required_concepts)
    completeness_score = (
        round((len(covered) / total_concepts) * 100.0, 1)
        if total_concepts > 0
        else 100.0
    )

    # Clarity checks whether the learner explained cause/effect ("because", "so", "when", "example").
    reasoning_markers = ["because", "so that", "when", "for example", "which means", "instead"]
    has_reasoning = any(marker in normalized_text for marker in reasoning_markers)
    clarity_base = min(100.0, (word_count / 45.0) * 80.0)
    clarity_score = round(min(100.0, clarity_base + (20.0 if has_reasoning else 0.0)), 1)

    accuracy_score = round((completeness_score * 0.7) + (clarity_score * 0.3), 1)
    overall_score = round((completeness_score + clarity_score + accuracy_score) / 3.0, 1)
    ready_for_interview = overall_score >= 70.0 and len(missing) <= 1

    if ready_for_interview:
        feedback_message = (
            "Great teach-back! You explained this clearly in your own words and covered the core mental model."
        )
        mental_model_tip = "Try explaining a failure case or trade-off next to make your answer stand out even more."
    else:
        feedback_message = (
            "You're on the right track, but a few key building blocks were missing from your explanation."
        )
        mental_model_tip = (
            f"Revisit these concepts and connect how they work together: {', '.join(missing) if missing else 'add a concrete example using because/for example'}."
        )

    now = datetime.now(timezone.utc)
    attempt = ExplainItAttempt(
        topic_id=request.topic_id,
        topic_title=request.topic_title,
        learner_explanation=request.learner_explanation,
        accuracy_score=accuracy_score,
        clarity_score=clarity_score,
        completeness_score=completeness_score,
        overall_score=overall_score,
        missing_concepts=json.dumps(missing),
        feedback_message=feedback_message,
        ready_for_interview=ready_for_interview,
        created_at=now,
    )
    database.add(attempt)
    database.commit()
    record_daily_activity(database, minutes_spent=8)

    return ExplainItEvaluationResponse(
        accuracy_score=accuracy_score,
        clarity_score=clarity_score,
        completeness_score=completeness_score,
        overall_score=overall_score,
        covered_concepts=covered,
        missing_concepts=missing,
        ready_for_interview=ready_for_interview,
        feedback_message=feedback_message,
        mental_model_tip=mental_model_tip,
        created_at=now,
    )
