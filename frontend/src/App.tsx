import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { CurriculumPage } from "./pages/CurriculumPage";
import { LessonDetailPage } from "./pages/LessonDetailPage";
import { VisualizationsPage } from "./pages/VisualizationsPage";
import { SystemDesignPage } from "./pages/SystemDesignPage";
import { DatabaseStudioPage } from "./pages/DatabaseStudioPage";
import { SecurityLabPage } from "./pages/SecurityLabPage";
import { InterviewSimulatorPage } from "./pages/InterviewSimulatorPage";
import { ExplainItPage } from "./pages/ExplainItPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { CodeExplorerPage } from "./pages/CodeExplorerPage";

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/learn" element={<CurriculumPage />} />
          <Route path="/learn/:topicId" element={<LessonDetailPage />} />
          <Route path="/visualizations" element={<VisualizationsPage />} />
          <Route path="/system-design" element={<SystemDesignPage />} />
          <Route path="/databases" element={<DatabaseStudioPage />} />
          <Route path="/security" element={<SecurityLabPage />} />
          <Route path="/interview" element={<InterviewSimulatorPage />} />
          <Route path="/explain" element={<ExplainItPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/code-explorer" element={<CodeExplorerPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
