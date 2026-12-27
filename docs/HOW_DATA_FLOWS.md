# How Data Flows Through Engineering Mastery Lab

Example: Saving a Recall Test Score

```text
User clicks "Check Recall Test & Save Score" (LessonDetailPage.tsx)
    ↓
apiClient.ts sends POST /api/progress/topics with JSON payload
    ↓
Vite dev proxy forwards /api/* -> http://127.0.0.1:8000/api/*
    ↓
FastAPI Router (backend/app/api/progress.py) receives request
    ↓
Pydantic (TopicProgressUpdateRequest) validates fields & bounds
    ↓
Service (progress_service.py -> upsert_topic_progress) computes next_review_days
    ↓
SQLAlchemy writes to engineering_mastery_lab.db & updates daily_activity_log
    ↓
FastAPI returns TopicProgressResponse JSON -> React updates UI
```
