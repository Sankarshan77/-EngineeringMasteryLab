# Frontend Guide

Located in `frontend/src/`:
- `App.tsx`: Defines all client-side routes using `react-router-dom`.
- `components/layout/AppShell.tsx`: Persistent sidebar, top search bar, and dark/light theme toggle.
- `components/common/CodeBlock.tsx`: Reusable native-language code viewer with copy & output toggle.
- `data/`: Strongly typed curriculum lessons, animations, system design blueprints, and interview questions.
- `pages/`: One focused component per major feature (Dashboard, LessonDetailPage, VisualizationsPage, SystemDesignPage, DatabaseStudioPage, SecurityLabPage, InterviewSimulatorPage, ExplainItPage, RoadmapPage, CodeExplorerPage).
- `services/apiClient.ts`: Centralized `fetch()` functions talking to `/api/*`.
