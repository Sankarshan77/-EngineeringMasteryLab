# Backend Guide

Located in `backend/app/`:
- `main.py`: FastAPI entry point, CORS configuration, startup database creation, and router registration.
- `core/config.py`: Central settings (`database_url`, `allowed_cors_origins`).
- `database/connection.py`: SQLAlchemy engine, `SessionLocal`, and `get_database_session()` dependency.
- `models/progress.py`: SQLAlchemy ORM tables (`topic_progress`, `interview_attempts`, `explain_it_attempts`, `daily_activity_log`).
- `schemas/`: Pydantic request/response models for automatic input validation.
- `services/`: Business logic separated from HTTP routing (progress calculations, isolated SQLite sandbox, Redis simulator, interview evaluator).
- `api/`: Thin FastAPI route handlers.
