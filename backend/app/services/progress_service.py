"""
Learning Progress Service.

Why this file exists:
Separating database queries and progress calculations from FastAPI route
handlers keeps the routes thin and easy to read. This file handles:
- Saving and updating topic mastery
- Recording daily study activity for streaks
- Computing spaced repetition intervals (1 -> 3 -> 7 -> 14 days)
- Building the Learning Dashboard summary
"""

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models.progress import (
    TopicProgress,
    InterviewAttempt,
    ExplainItAttempt,
    DailyActivityLog,
)
from app.schemas.progress import (
    TopicProgressUpdateRequest,
    TopicProgressResponse,
    CategorySummary,
    DashboardSummaryResponse,
)


def record_daily_activity(database: Session, minutes_spent: int = 5) -> None:
    """
    Record that the learner studied today so we can calculate real streaks.
    Uses YYYY-MM-DD in UTC for consistent date comparison.
    """
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing_log = (
        database.query(DailyActivityLog)
        .filter(DailyActivityLog.activity_date == today_str)
        .first()
    )

    if existing_log is not None:
        existing_log.actions_count += 1
        existing_log.minutes_spent += minutes_spent
    else:
        new_log = DailyActivityLog(
            activity_date=today_str,
            actions_count=1,
            minutes_spent=minutes_spent,
        )
        database.add(new_log)

    database.commit()


def calculate_next_review_days(status: str, current_interval: int, confidence: int) -> int:
    """
    Compute the next spaced-repetition interval in days.

    If the learner needs revision or has low confidence, reset to 1 day.
    If completed with good confidence, expand the interval: 1 -> 3 -> 7 -> 14 -> 30.
    """
    if status == "needs_revision" or confidence <= 2:
        return 1

    if status == "completed":
        if current_interval < 3:
            return 3
        if current_interval < 7:
            return 7
        if current_interval < 14:
            return 14
        return 30

    return 1


def upsert_topic_progress(
    database: Session,
    request: TopicProgressUpdateRequest,
) -> TopicProgress:
    """Create or update a topic's progress record in SQLite."""
    existing = (
        database.query(TopicProgress)
        .filter(TopicProgress.topic_id == request.topic_id)
        .first()
    )

    now = datetime.now(timezone.utc)

    if existing is None:
        next_days = calculate_next_review_days(
            status=request.status,
            current_interval=1,
            confidence=request.confidence_score,
        )
        new_record = TopicProgress(
            topic_id=request.topic_id,
            category=request.category,
            status=request.status,
            confidence_score=request.confidence_score,
            quiz_score=request.quiz_score if request.quiz_score is not None else 0.0,
            review_count=1,
            next_review_days=next_days,
            notes=request.notes or "",
            last_studied_at=now,
        )
        database.add(new_record)
        database.commit()
        database.refresh(new_record)
        record_daily_activity(database, minutes_spent=10)
        return new_record

    existing.category = request.category
    existing.status = request.status
    existing.confidence_score = request.confidence_score
    if request.quiz_score is not None:
        existing.quiz_score = request.quiz_score
    if request.notes is not None:
        existing.notes = request.notes

    existing.review_count += 1
    existing.next_review_days = calculate_next_review_days(
        status=request.status,
        current_interval=existing.next_review_days,
        confidence=request.confidence_score,
    )
    existing.last_studied_at = now

    database.commit()
    database.refresh(existing)
    record_daily_activity(database, minutes_spent=10)
    return existing


def calculate_current_streak(database: Session) -> int:
    """
    Count consecutive days ending today (or yesterday) with recorded activity.
    """
    logs = (
        database.query(DailyActivityLog)
        .order_by(DailyActivityLog.activity_date.desc())
        .all()
    )
    if not logs:
        return 0

    recorded_dates = {log.activity_date for log in logs}
    today = datetime.now(timezone.utc).date()

    # If the user hasn't studied today yet, check if they studied yesterday
    # so their streak doesn't appear broken mid-day.
    if today.strftime("%Y-%m-%d") in recorded_dates:
        check_date = today
    elif (today - timedelta(days=1)).strftime("%Y-%m-%d") in recorded_dates:
        check_date = today - timedelta(days=1)
    else:
        return 0

    streak = 0
    while check_date.strftime("%Y-%m-%d") in recorded_dates:
        streak += 1
        check_date = check_date - timedelta(days=1)

    return streak


def build_dashboard_summary(database: Session) -> DashboardSummaryResponse:
    """Aggregate all learning metrics for the Learning Dashboard."""
    all_progress = database.query(TopicProgress).all()
    interview_attempts = database.query(InterviewAttempt).all()
    explain_attempts = database.query(ExplainItAttempt).all()

    completed_topics = 0
    in_progress_topics = 0
    needs_revision_topics = 0
    quiz_scores: list[float] = []

    # Group topics by category to build subject-wise confidence metrics.
    category_groups: dict[str, list[TopicProgress]] = {}

    for item in all_progress:
        if item.status == "completed":
            completed_topics += 1
        elif item.status == "in_progress":
            in_progress_topics += 1
        elif item.status == "needs_revision":
            needs_revision_topics += 1

        if item.quiz_score > 0:
            quiz_scores.append(item.quiz_score)

        if item.category not in category_groups:
            category_groups[item.category] = []
        category_groups[item.category].append(item)

    category_summaries: list[CategorySummary] = []
    for category_name, items in sorted(category_groups.items()):
        total_in_cat = len(items)
        completed_in_cat = sum(1 for i in items if i.status == "completed")
        revision_in_cat = sum(1 for i in items if i.status == "needs_revision")
        avg_confidence = sum(i.confidence_score for i in items) / total_in_cat
        cat_quiz_scores = [i.quiz_score for i in items if i.quiz_score > 0]
        avg_cat_quiz = (
            sum(cat_quiz_scores) / len(cat_quiz_scores) if cat_quiz_scores else 0.0
        )

        category_summaries.append(
            CategorySummary(
                category=category_name,
                total_tracked=total_in_cat,
                completed_count=completed_in_cat,
                needs_revision_count=revision_in_cat,
                average_confidence=round(avg_confidence, 2),
                average_quiz_score=round(avg_cat_quiz, 1),
            )
        )

    average_quiz = round(sum(quiz_scores) / len(quiz_scores), 1) if quiz_scores else 0.0

    # Compute Interview Readiness Score (0 to 100) from three real signals:
    # 40% topic completion & confidence, 30% interview scores, 30% explain-it scores.
    avg_interview_score = (
        sum(a.score_percent for a in interview_attempts) / len(interview_attempts)
        if interview_attempts
        else 0.0
    )
    avg_explain_score = (
        sum(e.overall_score for e in explain_attempts) / len(explain_attempts)
        if explain_attempts
        else 0.0
    )

    if all_progress:
        avg_conf_percent = (
            sum(p.confidence_score for p in all_progress) / (len(all_progress) * 5.0)
        ) * 100.0
    else:
        avg_conf_percent = 0.0

    readiness_score = round(
        (0.4 * avg_conf_percent)
        + (0.3 * avg_interview_score)
        + (0.3 * avg_explain_score),
        1,
    )

    weak_topics = [
        TopicProgressResponse.model_validate(item)
        for item in all_progress
        if item.status == "needs_revision"
        or item.confidence_score <= 2
        or (0 < item.quiz_score < 60)
    ]

    now = datetime.now(timezone.utc)
    due_for_revision: list[TopicProgressResponse] = []
    for item in all_progress:
        if item.last_studied_at is None:
            continue
        studied_at = item.last_studied_at
        if studied_at.tzinfo is None:
            studied_at = studied_at.replace(tzinfo=timezone.utc)
        due_date = studied_at + timedelta(days=item.next_review_days)
        if now >= due_date or item.status == "needs_revision":
            due_for_revision.append(TopicProgressResponse.model_validate(item))

    return DashboardSummaryResponse(
        total_topics_tracked=len(all_progress),
        completed_topics=completed_topics,
        in_progress_topics=in_progress_topics,
        needs_revision_topics=needs_revision_topics,
        current_streak_days=calculate_current_streak(database),
        interview_readiness_score=readiness_score,
        average_quiz_score=average_quiz,
        total_interview_attempts=len(interview_attempts),
        total_explain_attempts=len(explain_attempts),
        category_summaries=category_summaries,
        weak_topics=weak_topics,
        due_for_revision=due_for_revision,
    )
