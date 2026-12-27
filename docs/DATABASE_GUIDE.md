# Database Guide

## 1. Persistent Progress Database (`backend/engineering_mastery_lab.db`)
Managed by SQLAlchemy ORM (`backend/app/models/progress.py`):
- `topic_progress`: Tracks status (`not_started`, `in_progress`, `needs_revision`, `completed`), confidence (1-5), quiz score, and spaced-repetition interval (`next_review_days`).
- `interview_attempts`: Stores submitted interview answers, matched/missed keywords, and scores.
- `explain_it_attempts`: Stores teach-back explanations and readiness results.
- `daily_activity_log`: Records one row per calendar day (YYYY-MM-DD) for real streak tracking.

## 2. Isolated SQL Sandbox (`:memory:`)
`SqlSandboxManager` in `backend/app/services/sql_sandbox_service.py` uses a completely separate in-memory SQLite database so learners can run `CREATE`, `INSERT`, `UPDATE`, `DELETE`, `JOIN`, `INDEX`, and `TRANSACTION` safely without touching their progress database.
