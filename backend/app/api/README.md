# `backend/app/api/`
Contains FastAPI `APIRouter` modules (`health.py`, `progress.py`, `sandbox.py`, `interview.py`).
Routes stay thin: they validate input with Pydantic, call a service function, and return JSON.
