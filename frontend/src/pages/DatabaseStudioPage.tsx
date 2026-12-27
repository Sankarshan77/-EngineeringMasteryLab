import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Database, Play, RotateCcw, Terminal } from "lucide-react";
import {
  executeRedisCommand,
  executeSqlQuery,
  fetchRedisKeys,
  fetchSqlTables,
  resetSqlSandbox,
  type RedisCommandResult,
  type RedisKeySnapshot,
  type SqlQueryResult,
  type SqlTableSnapshot,
} from "../services/apiClient";

const DATABASE_COMPARISON = [
  {
    name: "PostgreSQL",
    model: "Relational (Tables)",
    storage: "Disk + Buffer Pool",
    transactions: "Full ACID + MVCC",
    bestFor: "Core backend data, joins, financial/order integrity",
  },
  {
    name: "MySQL",
    model: "Relational (Tables)",
    storage: "InnoDB Disk + Buffer",
    transactions: "Full ACID",
    bestFor: "Web backends, read-heavy relational apps",
  },
  {
    name: "SQLite",
    model: "Relational (Single File)",
    storage: "Local `.db` file",
    transactions: "ACID (file locks)",
    bestFor: "Desktop/mobile apps, local-first tools, prototypes",
  },
  {
    name: "MongoDB",
    model: "Document (BSON/JSON)",
    storage: "Disk + WiredTiger",
    transactions: "Multi-doc ACID (v4+)",
    bestFor: "Evolving schemas, nested product catalogs, logs",
  },
  {
    name: "Redis",
    model: "Key-Value / Structures",
    storage: "RAM (In-Memory)",
    transactions: "Atomic single commands",
    bestFor: "Caching, rate limiting, sessions, queues",
  },
  {
    name: "ChromaDB",
    model: "Vector Embeddings",
    storage: "HNSW Index + DuckDB",
    transactions: "Collection CRUD",
    bestFor: "AI RAG semantic search & similarity matching",
  },
];

const DECISION_SCENARIOS = [
  {
    q: "Why use Redis instead of MySQL for caching?",
    a: "Redis serves reads directly from RAM in ~0.2ms with built-in TTL expiration (`EXPIRE`) and atomic `INCR`, whereas MySQL requires disk/buffer-pool B-tree traversal and SQL parsing.",
  },
  {
    q: "Why use SQLite instead of PostgreSQL for a local desktop app?",
    a: "SQLite runs embedded in-process inside a single `.db` file with zero server installation, whereas PostgreSQL requires running and managing a separate network daemon.",
  },
  {
    q: "Why use MongoDB instead of a relational database?",
    a: "When records have deeply nested or varying attributes (e.g. electronics vs clothing specs) that would otherwise require sparse columns or excessive EAV joins.",
  },
  {
    q: "Why use ChromaDB for vector search?",
    a: "Relational `LIKE '%text%'` only matches exact substrings. ChromaDB indexes high-dimensional embeddings with HNSW graphs to retrieve conceptually similar text.",
  },
];

export function DatabaseStudioPage() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<"sql" | "redis" | "compare">(
    searchParams.get("tab") === "redis" ? "redis" : "sql"
  );

  // SQL Sandbox state
  const [sqlInput, setSqlInput] = useState(
    "SELECT u.name, c.title, e.progress_percent\nFROM enrollments e\nJOIN users u ON e.user_id = u.id\nJOIN courses c ON e.course_id = c.id;"
  );
  const [sqlResult, setSqlResult] = useState<SqlQueryResult | null>(null);
  const [sqlTables, setSqlTables] = useState<SqlTableSnapshot[]>([]);

  // Redis Simulator state
  const [redisInput, setRedisInput] = useState('SET user:102 "Priya" EX 120');
  const [redisResult, setRedisResult] = useState<RedisCommandResult | null>(null);
  const [redisKeys, setRedisKeys] = useState<RedisKeySnapshot[]>([]);

  useEffect(() => {
    fetchSqlTables().then(setSqlTables).catch(() => {});
    fetchRedisKeys().then(setRedisKeys).catch(() => {});
  }, []);

  async function handleRunSql() {
    try {
      const res = await executeSqlQuery(sqlInput);
      setSqlResult(res);
      setSqlTables(res.tables_snapshot);
    } catch (err) {
      setSqlResult({
        success: false,
        message: "Failed to reach backend SQL sandbox.",
        columns: [],
        rows: [],
        rows_affected: 0,
        execution_time_ms: 0,
        tables_snapshot: sqlTables,
        is_simulation_note: "Backend offline",
      });
    }
  }

  async function handleResetSql() {
    try {
      const tables = await resetSqlSandbox();
      setSqlTables(tables);
      setSqlResult(null);
    } catch {
      setSqlResult({
        success: false,
        message: "Failed to reach backend SQL sandbox.",
        columns: [],
        rows: [],
        rows_affected: 0,
        execution_time_ms: 0,
        tables_snapshot: sqlTables,
        is_simulation_note: "Backend offline",
      });
    }
  }

  async function handleRunRedis(cmdOverride?: string) {
    const cmd = cmdOverride ?? redisInput;
    try {
      const res = await executeRedisCommand(cmd);
      setRedisResult(res);
      setRedisKeys(res.store_snapshot);
    } catch {
      setRedisResult({
        success: false,
        command: cmd,
        output: "(error) Could not reach backend Redis simulator on port 8010.",
        internal_explanation:
          "Make sure the FastAPI backend is running on port 8010.",
        store_snapshot: redisKeys,
        is_simulation_note: "Backend offline",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Database Mastery Studio
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Execute real SQL queries in an isolated SQLite sandbox, run Redis CLI
          commands, and learn how to choose the right database.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("sql")}
          className={`px-4 py-2 rounded-lg text-xs font-medium border ${
            activeTab === "sql"
              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
              : "bg-zinc-900 text-zinc-400 border-zinc-800"
          }`}
        >
          Live SQL Sandbox (SQLite)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("redis")}
          className={`px-4 py-2 rounded-lg text-xs font-medium border ${
            activeTab === "redis"
              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
              : "bg-zinc-900 text-zinc-400 border-zinc-800"
          }`}
        >
          Live Redis CLI Simulator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("compare")}
          className={`px-4 py-2 rounded-lg text-xs font-medium border ${
            activeTab === "compare"
              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
              : "bg-zinc-900 text-zinc-400 border-zinc-800"
          }`}
        >
          6-Database Comparison & Scenarios
        </button>
      </div>

      {/* Tab 1: SQL Sandbox */}
      {activeTab === "sql" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Database className="w-4 h-4" />
                Isolated In-Memory SQLite Sandbox
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSqlInput(
                      "INSERT INTO users (name, email, role) VALUES ('Rohan', 'rohan@lab.dev', 'student');"
                    )
                  }
                  className="px-2.5 py-1 rounded bg-zinc-800 text-[11px] text-zinc-300 hover:bg-zinc-700"
                >
                  Try INSERT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSqlInput("CREATE INDEX idx_users_email ON users(email);")
                  }
                  className="px-2.5 py-1 rounded bg-zinc-800 text-[11px] text-zinc-300 hover:bg-zinc-700"
                >
                  Try CREATE INDEX
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetSql()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 text-[11px] text-zinc-300 hover:bg-zinc-700"
                >
                  <RotateCcw className="w-3 h-3" /> Reset DB
                </button>
              </div>
            </div>

            <textarea
              rows={5}
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs sm:text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />

            <button
              type="button"
              onClick={() => void handleRunSql()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
            >
              <Play className="w-3.5 h-3.5" /> Execute SQL
            </button>

            {sqlResult && (
              <div
                className={`rounded-lg border p-4 space-y-3 ${
                  sqlResult.success
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-rose-500/30 bg-rose-500/5"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={
                      sqlResult.success ? "text-emerald-300" : "text-rose-300"
                    }
                  >
                    {sqlResult.message}
                  </span>
                  <span className="text-zinc-500">
                    {sqlResult.execution_time_ms} ms
                  </span>
                </div>

                {sqlResult.rows.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-400">
                          {sqlResult.columns.map((col) => (
                            <th key={col} className="py-1.5 pr-4 font-mono">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sqlResult.rows.map((row, idx) => (
                          <tr key={idx} className="border-b border-zinc-800/50">
                            {sqlResult.columns.map((col) => (
                              <td
                                key={col}
                                className="py-1.5 pr-4 font-mono text-zinc-200"
                              >
                                {String(row[col])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Tables Snapshot */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200">
              Live Database Tables Snapshot
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {sqlTables.map((table) => (
                <div
                  key={table.table_name}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2 overflow-x-auto"
                >
                  <div className="text-xs font-mono font-semibold text-indigo-300">
                    {table.table_name} ({table.rows.length} rows)
                  </div>
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500">
                        {table.columns.map((c) => (
                          <th key={c} className="py-1 pr-2">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((r, i) => (
                        <tr key={i} className="border-b border-zinc-800/40">
                          {table.columns.map((c) => (
                            <td key={c} className="py-1 pr-2 text-zinc-300">
                              {String(r[c])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Redis CLI Simulator */}
      {activeTab === "redis" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Terminal className="w-4 h-4" />
                Local Redis CLI Simulation
              </div>
              <span className="text-[11px] text-zinc-500">
                Simulated in-memory store
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                'SET user:101 "Sankarshan"',
                "GET user:101",
                "INCR api:requests:count",
                "EXPIRE api:requests:count 60",
                "TTL api:requests:count",
                "LPUSH jobs email_1 email_2",
                "LRANGE jobs 0 -1",
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setRedisInput(preset);
                    void handleRunRedis(preset);
                  }}
                  className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] font-mono text-zinc-300"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={redisInput}
                onChange={(e) => setRedisInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleRunRedis();
                }}
                className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100"
              />
              <button
                type="button"
                onClick={() => void handleRunRedis()}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
              >
                Run
              </button>
            </div>

            {redisResult && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 space-y-2">
                <div className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                  &gt; {redisResult.command}
                  {"\n"}
                  {redisResult.output}
                </div>
                <div className="text-xs text-zinc-300 pt-2 border-t border-zinc-800">
                  <span className="font-semibold text-indigo-300">
                    Internal Working:{" "}
                  </span>
                  {redisResult.internal_explanation}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
            <h3 className="text-sm font-semibold">
              Live Simulated Redis RAM State
            </h3>
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="py-2">Key</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Value</th>
                  <th className="py-2">TTL</th>
                </tr>
              </thead>
              <tbody>
                {redisKeys.map((item) => (
                  <tr key={item.key} className="border-b border-zinc-800/50">
                    <td className="py-2 text-indigo-300">{item.key}</td>
                    <td className="py-2 text-zinc-400">{item.data_type}</td>
                    <td className="py-2 text-zinc-200">
                      {JSON.stringify(item.value)}
                    </td>
                    <td className="py-2 text-amber-300">
                      {item.ttl_seconds === -1 ? "∞ (-1)" : `${item.ttl_seconds}s`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Comparison & Reasoning */}
      {activeTab === "compare" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400">
                  <th className="p-3">Database</th>
                  <th className="p-3">Data Model</th>
                  <th className="p-3">Storage</th>
                  <th className="p-3">Transactions</th>
                  <th className="p-3">Best Use Case</th>
                </tr>
              </thead>
              <tbody>
                {DATABASE_COMPARISON.map((db) => (
                  <tr key={db.name} className="border-b border-zinc-800/60">
                    <td className="p-3 font-semibold text-indigo-300">
                      {db.name}
                    </td>
                    <td className="p-3 text-zinc-300">{db.model}</td>
                    <td className="p-3 text-zinc-400">{db.storage}</td>
                    <td className="p-3 text-zinc-300">{db.transactions}</td>
                    <td className="p-3 text-zinc-300">{db.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DECISION_SCENARIOS.map((s) => (
              <div
                key={s.q}
                className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2"
              >
                <div className="text-sm font-semibold text-zinc-100">{s.q}</div>
                <p className="text-xs text-zinc-300 leading-relaxed">{s.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
