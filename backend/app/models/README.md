# `backend/app/models/` & `schemas/` & `database/` & `core/`
- `models/progress.py`: SQLAlchemy ORM tables (`TopicProgress`, `InterviewAttempt`, `ExplainItAttempt`, `DailyActivityLog`).
- `schemas/`: Pydantic models validating API requests and shaping responses.
- `database/connection.py`: SQLite engine and `get_database_session()` dependency.
- `core/config.py`: Central configuration (`ApplicationSettings`).
