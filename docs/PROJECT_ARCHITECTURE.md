# Project Architecture

Engineering Mastery Lab uses a clean **client-server** local-first architecture:

- **Frontend (`frontend/`)**: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Recharts.
- **Backend (`backend/`)**: Python 3.12 + FastAPI + Pydantic + SQLAlchemy + SQLite.

## Why This Split?
1. The browser (React) handles fast UI rendering, animations, and state.
2. The backend (FastAPI) handles persistent SQLite storage, isolated SQL sandbox execution, Redis CLI simulation, and interview answer evaluation.
3. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`, avoiding CORS headaches during development.
