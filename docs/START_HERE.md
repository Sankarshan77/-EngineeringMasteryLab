# Start Here — Engineering Mastery Lab

Welcome to **Engineering Mastery Lab**, a local-first interactive software engineering learning & interview preparation platform.

## Quick Setup & Run (Windows PowerShell)

### 1. Start the Backend (FastAPI + SQLite)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8010 --reload
```
API docs will be available at: `http://127.0.0.1:8010/docs`

### 2. Start the Frontend (React + Vite)
Open a second terminal:
```powershell
cd frontend
npx vite --host 127.0.0.1 --port 5178
```
Open your browser at: `http://127.0.0.1:5178/`

## How to Study With This Platform
1. Start at the **Dashboard** (`/`).
2. Open **30-Day Roadmap** (`/roadmap`) or **Curriculum** (`/learn`).
3. Study each topic in its native syntax, launch its **Visual Engine** animation (`/visualizations`), practice in the **Database Studio** (`/databases`) or **Security Lab** (`/security`), and test yourself in the **Interview Simulator** (`/interview`) and **Explain It Yourself** (`/explain`).
4. Explore **How This App Works** (`/code-explorer`) to learn from this codebase itself.
