# Engineering Mastery Lab — Backend (`backend/`)

FastAPI + Pydantic + SQLAlchemy + SQLite backend powering progress persistence, isolated SQL and Redis sandboxes, interview answer evaluation, and teach-back scoring.

---

## Tech Stack
- **Python 3.12**
- **FastAPI 0.115.6** & **Uvicorn 0.34.0** (ASGI web server)
- **Pydantic 2.10.4** & **pydantic-settings 2.7.1** (request/response validation and config)
- **SQLAlchemy 2.0.36** + **SQLite** (ORM and local persistence)
- **Pytest 8.3.4** + **HTTPX 0.28.1** (automated API testing)

---

## Directory Structure

```text
backend/
├── README.md
├── requirements.txt
├── engineering_mastery_lab.db      # Auto-created SQLite DB on startup
├── tests/
│   └── test_api.py                 # Pytest suite for health, sandboxes & progress
└── app/
    ├── main.py                     # FastAPI app, lifespan DB init, CORS, routers
    ├── core/
    │   └── config.py               # ApplicationSettings (DB URL, CORS origins)
    ├── database/
    │   └── connection.py           # SQLAlchemy engine, SessionLocal, get_database_session()
    ├── models/
    │   └── progress.py             # ORM tables: TopicProgress, InterviewAttempt, ExplainItAttempt, DailyActivityLog
    ├── schemas/
    │   ├── progress.py             # Progress & Dashboard Pydantic models
    │   ├── sandbox.py              # SQL Sandbox & Redis Simulator Pydantic models
    │   └── interview.py            # Interview & Explain-It Pydantic models
    ├── services/
    │   ├── progress_service.py     # Spaced repetition (1->3->7->14->30d), streaks, readiness score
    │   ├── sql_sandbox_service.py  # Isolated :memory: SQLite sandbox (pre-seeded users/courses/enrollments)
    │   ├── redis_sandbox_service.py# Local Redis CLI simulator with lazy TTL expiration
    │   └── interview_evaluator.py  # Deterministic concept-coverage & clarity evaluator
    └── api/
        ├── health.py               # GET /api/health
        ├── progress.py             # /api/progress/*
        ├── sandbox.py              # /api/sandbox/*
        └── interview.py            # /api/interview/*
```

---

## Request Lifecycle

```text
HTTP Request (from React via Vite proxy /api/*)
    ↓
CORSMiddleware (app/main.py)
    ↓
FastAPI Router (app/api/*.py)
    ↓
Pydantic Validation (app/schemas/*.py)
    ↓
Service Layer (app/services/*.py)
    ↓
SQLAlchemy ORM / Isolated Sandbox (app/database/connection.py)
    ↓
JSON Response
```

---

## Setup & Run (Windows PowerShell)

### First-Time Setup
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```

### Start Server
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8010 --reload
```
- Interactive Swagger UI: `http://127.0.0.1:8010/docs`
- Health Check: `http://127.0.0.1:8010/api/health`

---

## API Endpoints Reference

### Health
- `GET /api/health` — Returns `{"status": "ok", "service": "Engineering Mastery Lab API"}`.

### Learning Progress & Dashboard
- `GET /api/progress/topics` — List all saved `TopicProgress` records.
- `POST /api/progress/topics` — Upsert topic `status`, `confidence_score` (1–5), `quiz_score`, and `notes`; updates `daily_activity_log` and spaced-repetition `next_review_days`.
- `GET /api/progress/dashboard` — Returns readiness score, completion counts, daily streak, category summaries, weak topics, and revision-due topics.

### Database & Redis Sandboxes
- `GET /api/sandbox/sql/tables` — Snapshot of all tables in the isolated in-memory SQLite sandbox.
- `POST /api/sandbox/sql/execute` — Execute SQL (`CREATE`, `INSERT`, `SELECT`, `UPDATE`, `DELETE`, `JOIN`, `GROUP BY`, `INDEX`, `BEGIN/COMMIT/ROLLBACK`). Blocks `ATTACH`/`DETACH` for safety.
- `POST /api/sandbox/sql/reset` — Reset sandbox tables (`users`, `courses`, `enrollments`) to initial seed state.
- `GET /api/sandbox/redis/keys` — Snapshot of all active keys and remaining TTLs in simulated Redis RAM.
- `POST /api/sandbox/redis/execute` — Execute Redis CLI commands (`PING`, `SET`, `GET`, `DEL`, `INCR`, `DECR`, `EXPIRE`, `TTL`, `LPUSH`, `RPUSH`, `LRANGE`, `KEYS`, `FLUSHALL`).

### Interview Simulator & Explain-It-Yourself
- `POST /api/interview/evaluate` — Evaluates answer against expected concepts and explanation depth; persists `InterviewAttempt`.
- `GET /api/interview/history` — Returns the 20 most recent interview attempts.
- `POST /api/interview/explain-it` — Evaluates teach-back accuracy, clarity, and completeness; persists `ExplainItAttempt`.
- `GET /api/interview/explain-it/history` — Returns the 20 most recent teach-back attempts.

---

## Database Tables (`engineering_mastery_lab.db`)
1. `topic_progress`: `topic_id`, `category`, `status`, `confidence_score`, `quiz_score`, `review_count`, `next_review_days`, `notes`, `last_studied_at`, `updated_at`
2. `interview_attempts`: `question_id`, `category`, `difficulty`, `user_answer`, `score_percent`, `matched_keywords`, `missed_keywords`, `feedback_summary`, `time_taken_seconds`, `created_at`
3. `explain_it_attempts`: `topic_id`, `topic_title`, `learner_explanation`, `accuracy_score`, `clarity_score`, `completeness_score`, `overall_score`, `missing_concepts`, `feedback_message`, `ready_for_interview`, `created_at`
4. `daily_activity_log`: `activity_date` (`YYYY-MM-DD`), `actions_count`, `minutes_spent`, `created_at`

---

## Running Tests
```powershell
$env:PYTHONPATH="backend"
backend\.venv\Scripts\pytest.exe backend\tests -v
```
