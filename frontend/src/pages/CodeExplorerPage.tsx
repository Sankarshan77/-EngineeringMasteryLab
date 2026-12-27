import { useState } from "react";
import { Code2, FileCode, GitCommit } from "lucide-react";

interface SourceModuleDoc {
  id: string;
  featureName: string;
  filePath: string;
  layer: "Backend (FastAPI)" | "Frontend (React + TS)";
  purpose: string;
  inputs: string;
  outputs: string;
  functionsInvolved: string[];
  dependencies: string[];
  executionFlow: string[];
  whyWrittenThisWay: string;
}

const APP_SOURCE_MODULES: SourceModuleDoc[] = [
  {
    id: "backend-main",
    featureName: "FastAPI Entry Point & CORS Middleware",
    filePath: "backend/app/main.py",
    layer: "Backend (FastAPI)",
    purpose:
      "Initializes the SQLite database tables on startup, configures CORS for the Vite frontend, and mounts all `/api/*` routers.",
    inputs: "HTTP requests from http://localhost:5173",
    outputs: "Routed JSON responses from health, progress, sandbox, and interview endpoints",
    functionsInvolved: ["application_lifespan()", "app.add_middleware()", "app.include_router()"],
    dependencies: ["fastapi", "app.core.config", "app.database.connection", "app.api.*"],
    executionFlow: [
      "Uvicorn starts `app` and triggers `application_lifespan`.",
      "`create_all_database_tables()` creates SQLite tables if missing.",
      "Every incoming request passes through CORSMiddleware before reaching a route handler.",
    ],
    whyWrittenThisWay:
      "Using `lifespan` instead of deprecated `@app.on_event('startup')` is the modern FastAPI pattern, and mounting routers under `/api` cleanly separates API routes from frontend routes.",
  },
  {
    id: "redis-sim",
    featureName: "Local Redis CLI Simulator",
    filePath: "backend/app/services/redis_sandbox_service.py",
    layer: "Backend (FastAPI)",
    purpose:
      "Simulates Redis commands (SET, GET, INCR, EXPIRE, TTL, LPUSH, LRANGE) in Python RAM so learners can practice Redis without installing a Redis server.",
    inputs: "Raw CLI command string (e.g., `SET user:101 \"Sankarshan\"`)",
    outputs: "`RedisCommandResponse` with CLI output, internal explanation, and live RAM key snapshot",
    functionsInvolved: ["RedisSimulator.execute_command()", "_purge_expired_key()", "get_snapshot()"],
    dependencies: ["shlex", "time", "app.schemas.sandbox"],
    executionFlow: [
      "Parses command safely with `shlex.split()` so quoted strings stay intact.",
      "Purges expired keys lazily (just like real Redis!) before reading or writing.",
      "Executes the command and returns both the output and a plain-English explanation of what Redis did internally.",
    ],
    whyWrittenThisWay:
      "Keeping this in a dedicated service class (`RedisSimulator`) separates command parsing from HTTP routing in `api/sandbox.py`.",
  },
  {
    id: "sql-sandbox",
    featureName: "Isolated SQLite SQL Sandbox",
    filePath: "backend/app/services/sql_sandbox_service.py",
    layer: "Backend (FastAPI)",
    purpose:
      "Lets learners run real SQL queries (CREATE, INSERT, JOIN, INDEX, TRANSACTION) safely without risking the app's own progress database.",
    inputs: "SQL query string from Database Studio",
    outputs: "`SqlQueryResponse` containing query rows, execution time, and a snapshot of all tables",
    functionsInvolved: ["SqlSandboxManager.execute_query()", "get_tables_snapshot()", "reset()"],
    dependencies: ["sqlite3", "time", "app.schemas.sandbox"],
    executionFlow: [
      "Maintains a separate `:memory:` SQLite connection pre-seeded with `users`, `courses`, and `enrollments`.",
      "Blocks `ATTACH`/`DETACH` commands so sandbox queries cannot touch files on disk.",
      "Executes statements, measures elapsed ms, and returns updated table snapshots.",
    ],
    whyWrittenThisWay:
      "Using a dedicated `:memory:` SQLite connection guarantees total isolation from `engineering_mastery_lab.db`.",
  },
  {
    id: "visual-engine",
    featureName: "Interactive Visual Learning Engine",
    filePath: "frontend/src/pages/VisualizationsPage.tsx",
    layer: "Frontend (React + TS)",
    purpose:
      "Renders step-by-step animated diagrams for Redis, JVM Memory, JS Event Loop, Docker, B-Trees, TCP, Load Balancers, and ReAct Agents.",
    inputs: "`VISUALIZATIONS` array from `frontend/src/data/visualizationsData.ts` + playback state",
    outputs: "Interactive animated node cards, packet flow badge, and plain-English step explanation",
    functionsInvolved: ["VisualizationsPage()", "selectVisualization()", "getHighlightClasses()"],
    dependencies: ["react", "framer-motion", "lucide-react", "visualizationsData.ts"],
    executionFlow: [
      "Reads `?viz=` URL query param so lessons can deep-link directly to their matching animation.",
      "A `useEffect` interval advances `stepIndex` automatically when `isPlaying` is true, scaled by `speedMultiplier`.",
      "Framer Motion animates node scale and packet indicators on every step change (respecting `prefers-reduced-motion`).",
    ],
    whyWrittenThisWay:
      "Using a data-driven `VisualizationStep[]` structure means adding a new animation only requires adding data, not rewriting playback controls.",
  },
  {
    id: "lesson-engine",
    featureName: "12-Step Native-Language Lesson Engine",
    filePath: "frontend/src/pages/LessonDetailPage.tsx",
    layer: "Frontend (React + TS)",
    purpose:
      "Renders every technology topic using the 12-step methodology (WHAT, WHY, WHERE, HOW, Native Code, Visualization, Practical Example, Comparisons, Interview Practice, Recall Test) and saves mastery to SQLite.",
    inputs: "URL param `:topicId` -> `findTopicById(topicId)`",
    outputs: "Interactive lesson UI + `POST /api/progress/topics` persistence",
    functionsInvolved: ["LessonDetailPage()", "handleSubmitRecallTest()", "handleSaveProgress()"],
    dependencies: ["react-router-dom", "CodeBlock.tsx", "apiClient.ts"],
    executionFlow: [
      "Looks up the topic in `ALL_CURRICULUM_TOPICS` and loads saved progress from `/api/progress/topics`.",
      "Hides interview model answers until the learner writes at least 10 characters.",
      "Grades the Recall Test locally and persists score + status (`completed` or `needs_revision`) to SQLite.",
    ],
    whyWrittenThisWay:
      "Separating curriculum content (`src/data/curriculum*.ts`) from the template (`LessonDetailPage.tsx`) lets us add new technologies without duplicating UI code.",
  },
];

export function CodeExplorerPage() {
  const [selectedId, setSelectedId] = useState(APP_SOURCE_MODULES[0].id);
  const active =
    APP_SOURCE_MODULES.find((m) => m.id === selectedId) ??
    APP_SOURCE_MODULES[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          How This Application Works (Source Code Explorer)
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Inspect the actual architecture, files, inputs, outputs, and design
          decisions behind Engineering Mastery Lab itself.
        </p>
      </div>

      {/* Request Flow Banner */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-wrap items-center gap-2 text-xs font-mono text-indigo-300">
        <GitCommit className="w-4 h-4 shrink-0" />
        <span>React UI</span>
        <span className="text-zinc-500">→</span>
        <span>apiClient.ts (fetch)</span>
        <span className="text-zinc-500">→</span>
        <span>FastAPI Router</span>
        <span className="text-zinc-500">→</span>
        <span>Pydantic Schema</span>
        <span className="text-zinc-500">→</span>
        <span>Service Layer</span>
        <span className="text-zinc-500">→</span>
        <span>SQLAlchemy / SQLite</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Module List */}
        <div className="space-y-2">
          {APP_SOURCE_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedId(mod.id)}
              className={`w-full text-left rounded-xl border p-4 transition-colors ${
                mod.id === active.id
                  ? "border-indigo-500/50 bg-indigo-500/10"
                  : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900"
              }`}
            >
              <div className="text-[11px] text-indigo-400 font-medium">
                {mod.layer}
              </div>
              <div className="text-sm font-semibold text-zinc-100 mt-0.5">
                {mod.featureName}
              </div>
              <div className="text-[11px] font-mono text-zinc-400 mt-1">
                {mod.filePath}
              </div>
            </button>
          ))}
        </div>

        {/* Module Details */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-zinc-800 pb-4">
            <FileCode className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-lg font-bold">{active.featureName}</h2>
              <code className="text-xs text-emerald-300">{active.filePath}</code>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase text-zinc-400">
              Purpose
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {active.purpose}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-1">
              <div className="font-semibold text-indigo-400">Inputs</div>
              <p className="text-zinc-300">{active.inputs}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-1">
              <div className="font-semibold text-emerald-400">Outputs</div>
              <p className="text-zinc-300">{active.outputs}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-1.5">
              <div className="font-semibold text-amber-400">
                Functions Involved
              </div>
              {active.functionsInvolved.map((fn) => (
                <div key={fn} className="font-mono text-zinc-200">
                  • {fn}
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-1.5">
              <div className="font-semibold text-zinc-300">Dependencies</div>
              {active.dependencies.map((dep) => (
                <div key={dep} className="font-mono text-zinc-400">
                  • {dep}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase text-indigo-400">
              Execution Flow
            </div>
            <ol className="list-decimal list-inside text-xs sm:text-sm text-zinc-300 space-y-1">
              {active.executionFlow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Code2 className="w-4 h-4" />
              Why Written This Way
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {active.whyWrittenThisWay}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
