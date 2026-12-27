import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { ALL_CURRICULUM_TOPICS } from "../data/curriculumData";
import { fetchAllTopicProgress } from "../services/apiClient";
import type { TopicProgressRecord } from "../types/curriculum";

const ROADMAP_WEEKS = [
  {
    week: 1,
    title: "Week 1: Programming Languages & Core CS",
    focus: "Java OOP/JVM, Python, C++, JS Event Loop, TypeScript, SQL, DSA, OS, Networks, DBMS",
    days: "Days 1 – 7",
  },
  {
    week: 2,
    title: "Week 2: Backend, Databases & Security",
    focus: "REST APIs, FastAPI, Spring Boot, Redis, B-Tree Indexing, SQL vs NoSQL vs Vector, Auth/JWT, SQLi/XSS",
    days: "Days 8 – 14",
  },
  {
    week: 3,
    title: "Week 3: Infrastructure, Cloud & AI Agents",
    focus: "Git/GitHub, Linux CLI, Docker, Nginx, AWS/Terraform/CI-CD, RAG, ReAct AI Agents",
    days: "Days 15 – 21",
  },
  {
    week: 4,
    title: "Week 4: Interview Preparation & Mock Drills",
    focus: "System Design Studio blueprints, Timed Interview Simulator, Explain-It-Yourself teach-backs, Spaced Repetition",
    days: "Days 22 – 30",
  },
];

export function RoadmapPage() {
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});

  useEffect(() => {
    fetchAllTopicProgress()
      .then((records) => {
        const mapped: Record<string, TopicProgressRecord> = {};
        for (const r of records) {
          mapped[r.topic_id] = r;
        }
        setProgressMap(mapped);
      })
      .catch(() => {});
  }, []);

  const weakOrRevisionTopics = ALL_CURRICULUM_TOPICS.filter((t) => {
    const p = progressMap[t.id];
    return p && (p.status === "needs_revision" || p.confidence_score <= 2);
  });

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          30-Day Adaptive Interview Roadmap
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Structured 4-week plan prioritizing high-frequency fresher interview
          concepts with spaced repetition.
        </p>
      </div>

      {weakOrRevisionTopics.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <RefreshCw className="w-4 h-4" />
            Adaptive Priority: Revisit These Topics Today
          </div>
          <div className="flex flex-wrap gap-2">
            {weakOrRevisionTopics.map((t) => (
              <Link
                key={t.id}
                to={`/learn/${t.id}`}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-amber-500/30 text-xs text-amber-200 hover:bg-zinc-800"
              >
                {t.title} →
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        {ROADMAP_WEEKS.map((wk) => {
          const weekTopics = ALL_CURRICULUM_TOPICS.filter(
            (t) => t.weekNumber === wk.week
          );

          return (
            <div
              key={wk.week}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-indigo-400">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {wk.days}
                  </div>
                  <h2 className="text-lg font-semibold mt-0.5">{wk.title}</h2>
                </div>
                <span className="text-xs text-zinc-400">{wk.focus}</span>
              </div>

              {weekTopics.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {weekTopics.map((topic) => {
                    const p = progressMap[topic.id];
                    const isDone = p?.status === "completed";
                    return (
                      <Link
                        key={topic.id}
                        to={`/learn/${topic.id}`}
                        className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 hover:border-indigo-500/40"
                      >
                        <div className="flex items-center gap-3">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                          )}
                          <div>
                            <div className="text-xs font-medium text-zinc-100">
                              {topic.title}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              {topic.category} • {topic.estimatedMinutes}m
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] text-indigo-400">Open</span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <Link
                    to="/system-design"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 hover:border-indigo-500/40"
                  >
                    <div className="font-semibold text-zinc-100">
                      System Design Drills
                    </div>
                    <div className="text-zinc-400 mt-1">
                      Practice all 10 architectures & failure cases
                    </div>
                  </Link>
                  <Link
                    to="/interview"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 hover:border-indigo-500/40"
                  >
                    <div className="font-semibold text-zinc-100">
                      Timed Mock Interviews
                    </div>
                    <div className="text-zinc-400 mt-1">
                      Test all 16 categories without notes
                    </div>
                  </Link>
                  <Link
                    to="/explain"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 hover:border-indigo-500/40"
                  >
                    <div className="font-semibold text-zinc-100">
                      Explain-It-Yourself
                    </div>
                    <div className="text-zinc-400 mt-1">
                      Verify you can teach every core concept clearly
                    </div>
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
