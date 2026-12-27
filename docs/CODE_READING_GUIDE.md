# Code Reading Guide (For Beginners)

If you want to learn how this application is built:
1. Start with `backend/app/main.py` to see how a FastAPI server boots up.
2. Read `backend/app/models/progress.py` to see how Python classes map to SQLite tables.
3. Read `backend/app/api/progress.py` and `backend/app/services/progress_service.py` to see how routes delegate business logic to services.
4. Read `frontend/src/App.tsx` and `frontend/src/components/layout/AppShell.tsx` to see React routing and layout.
5. Read `frontend/src/pages/LessonDetailPage.tsx` and `frontend/src/pages/VisualizationsPage.tsx` to see React state, `useEffect`, and Framer Motion animations in action.
