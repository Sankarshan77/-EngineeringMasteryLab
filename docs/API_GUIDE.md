# API Guide

All endpoints are prefixed with `/api`:
- `GET /api/health` — Backend health check.
- `GET /api/progress/topics` — List all saved topic progress records.
- `POST /api/progress/topics` — Save or update topic status, confidence, quiz score, and notes.
- `GET /api/progress/dashboard` — Aggregated readiness score, streak, category stats, and revision queue.
- `GET /api/sandbox/sql/tables` — Snapshot of tables in the isolated SQL sandbox.
- `POST /api/sandbox/sql/execute` — Run SQL queries in the isolated sandbox.
- `POST /api/sandbox/sql/reset` — Reset SQL sandbox to initial seed tables.
- `GET /api/sandbox/redis/keys` — Snapshot of keys in the simulated Redis store.
- `POST /api/sandbox/redis/execute` — Run Redis CLI commands in the simulator.
- `POST /api/interview/evaluate` — Evaluate and persist an interview answer.
- `POST /api/interview/explain-it` — Evaluate and persist an Explain-It-Yourself teach-back.
