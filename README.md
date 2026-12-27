# Engineering Mastery Lab

![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20TypeScript-61DAFB?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20SQLite-009688?style=flat-square&logo=fastapi)
![Tailwind](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?style=flat-square&logo=tailwind-css)
![Local First](https://img.shields.io/badge/Mode-100%25%20Local--First-6366f1?style=flat-square)

*Understand the technology. See how it works. Write the code. Explain it confidently.*

A complete, local-first interactive Software Engineering learning and fresher interview preparation platform built with **React + TypeScript + Tailwind CSS + Framer Motion + Recharts** and **Python + FastAPI + SQLAlchemy + SQLite**.

---

## Architecture Overview

```mermaid
flowchart LR
    UI["React + Vite Frontend (127.0.0.1:5178)"] -->|"/api/* proxy"| API["FastAPI Backend (127.0.0.1:8010)"]
    API --> Progress["Progress & Spaced Repetition (SQLite)"]
    API --> SQL["Isolated SQLite SQL Sandbox (:memory:)"]
    API --> Redis["Local Redis CLI Simulator (RAM)"]
    API --> Eval["Interview & Teach-Back Evaluator"]
```

---

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons, React Router v6
- **Backend**: Python 3.12, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0, SQLite
- **Testing**: Pytest + HTTPX (`TestClient`), TypeScript (`tsc -b`) + Vite production build

---

## Core Modules

1. **Learning Dashboard (`/`)**: Tracks interview readiness score (40% mastery/confidence + 30% interview + 30% teach-back), completed topics, SQLite-backed daily study streak, average quiz score, Recharts category bar chart, and spaced-repetition revision queue.
2. **Native-Language Curriculum & 12-Step Lesson Engine (`/learn`, `/learn/:topicId`)**:
   Every topic follows: *What → Why → Where → How → Native Code/CLI → Visualization → Practical Scenario → Comparisons → Advantages/Limitations & Misconceptions → Interview Questions → Answer Practice (hidden until submitted) → Recall Test*.
   - **Programming Languages**: Java OOP & JVM, Python Internals & GIL, C++ Pointers & RAII, JS Event Loop, TypeScript Types & Generics, SQL Joins & Transactions
   - **Frontend**: HTML5/CSS3/DOM & Rendering Pipeline, React Components/Hooks/Virtual DOM
   - **Backend**: REST APIs & Middleware, FastAPI & Pydantic, Spring Boot & IoC/DI
   - **Databases**: Redis & Rate Limiting, B-Tree Indexing & EXPLAIN, MySQL/PostgreSQL/SQLite/MongoDB/ChromaDB
   - **DevOps & Cloud**: Git & GitHub, Linux CLI & Networking, Docker & Volumes, Nginx Reverse Proxy & Load Balancing, AWS (EC2/S3/VPC/IAM/ECS), Terraform & GitHub Actions CI/CD
   - **Security**: Auth/JWT/Sessions/OAuth 2.0, Password Hashing/SQLi/XSS/CSRF/CORS
   - **CS Fundamentals**: OOP & SOLID, OS Processes/Threads/Deadlocks, Computer Networks (DNS/TCP/TLS/HTTP), DBMS (ACID/3NF), DSA in Java
   - **AI & Agents**: LLM/RAG/Embeddings, ReAct Agents & Tool Calling
3. **Interactive Visual Learning Engine (`/visualizations`)**: 10 step-by-step animated visualizations with Play, Pause, Previous/Next Step, Reset, Speed Control (`0.5x`, `1x`, `2x`), and animated SVG packet flow.
4. **System Design Learning Studio (`/system-design`)**: 10 foundational concepts + 10 interactive blueprints (URL Shortener, Chat App, File Storage, E-Commerce, Auth Service, Rate Limiter, Notification Service, Video Streaming, API Gateway, AI Agent System) with clickable component inspection and node failure simulation.
5. **Database Mastery Studio (`/databases`)**: Live isolated in-memory SQLite SQL sandbox, local Redis CLI simulator with TTL expiration, and 6-database comparison matrix.
6. **Security Learning Lab (`/security`)**: Safe local simulations for SQL Injection, XSS, and Brute-Force Rate Limiting, plus CSRF, CORS, OAuth 2.0, RBAC, TLS, and Secrets Management.
7. **Interview Simulator (`/interview`) & Explain It Yourself (`/explain`)**: Timed practice across 16 categories and teach-back evaluation persisted to SQLite.
8. **30-Day Adaptive Roadmap (`/roadmap`) & Source Code Explorer (`/code-explorer`)**: Structured 4-week interview plan and an interactive explorer of this application's own architecture.

---

## Project Structure

```text
EngineeringMasteryLab/
├── README.md
├── docs/                           # Architecture, API, DB & code-reading guides
├── backend/                        # FastAPI + SQLAlchemy + SQLite API
│   ├── README.md
│   ├── requirements.txt
│   ├── tests/test_api.py
│   └── app/
│       ├── main.py
│       ├── core/config.py
│       ├── database/connection.py
│       ├── models/progress.py
│       ├── schemas/
│       ├── services/
│       └── api/
└── frontend/                       # React + TypeScript + Vite + Tailwind UI
    ├── README.md
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── types/curriculum.ts
        ├── services/apiClient.ts
        ├── components/
        ├── data/
        └── pages/
```

---

## First-Time Installation

### 1. Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```

### 2. Frontend
```powershell
cd frontend
npm install
```

---

## Running Locally (Windows PowerShell)

### 1. Start the Backend (FastAPI + SQLite)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8010 --reload
```
- Backend API & Swagger Docs: `http://127.0.0.1:8010/docs`
- SQLite database (`backend/engineering_mastery_lab.db`) is created automatically on startup.

### 2. Start the Frontend (React + Vite)
Open a second terminal:
```powershell
cd frontend
npx vite --host 127.0.0.1 --port 5178
```
- Open `http://127.0.0.1:5178/` in your browser.
- Vite proxies all `/api/*` requests to `http://127.0.0.1:8010`.

---

## Running Tests & Production Build

### Backend Tests (`pytest`)
```powershell
$env:PYTHONPATH="backend"
backend\.venv\Scripts\pytest.exe backend\tests -v
```

### Frontend Typecheck & Build
```powershell
cd frontend
npm run build
```

---

## Troubleshooting
- **Port conflict (`8000` / `5173`)**: If Docker Desktop or another local service is using `8000` or `5173`, use the configured ports `8010` (backend) and `5178` (frontend) with `--host 127.0.0.1` so IPv4 `127.0.0.1` resolves reliably.
- **Database Studio commands not running**: Verify `http://127.0.0.1:8010/api/health` returns `{"status":"ok"}` and that `frontend/vite.config.ts` proxies `/api` to `http://127.0.0.1:8010`.

---

## Documentation (`docs/`)

- [Start Here](docs/START_HERE.md)
- [Project Architecture](docs/PROJECT_ARCHITECTURE.md)
- [Frontend Guide](docs/FRONTEND_GUIDE.md)
- [Backend Guide](docs/BACKEND_GUIDE.md)
- [Database Guide](docs/DATABASE_GUIDE.md)
- [API Guide](docs/API_GUIDE.md)
- [How Data Flows](docs/HOW_DATA_FLOWS.md)
- [Code Reading Guide](docs/CODE_READING_GUIDE.md)
- [Development Decisions](docs/DEVELOPMENT_DECISIONS.md)
