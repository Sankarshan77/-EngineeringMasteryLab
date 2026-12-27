# `backend/app/services/`
Contains business logic separated from HTTP routing:
- `progress_service.py`: Spaced repetition & dashboard aggregation.
- `sql_sandbox_service.py`: Isolated `:memory:` SQLite sandbox.
- `redis_sandbox_service.py`: Local Redis CLI simulator with TTL expiration.
- `interview_evaluator.py`: Deterministic concept-coverage grader.
