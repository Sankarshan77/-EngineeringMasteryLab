import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  Flame,
  RefreshCw,
  Target,
} from "lucide-react";
import { ALL_CURRICULUM_TOPICS, findTopicById } from "../data/curriculumData";
import { fetchDashboardSummary } from "../services/apiClient";
import type { DashboardSummary } from "../types/curriculum";

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [backendError, setBackendError] = useState(false);

  useEffect(() => {
    fetchDashboardSummary()
      .then((data) => {
        setSummary(data);
        setBackendError(false);
      })
      .catch(() => setBackendError(true));
  }, []);

  const totalCurriculumTopics = ALL_CURRICULUM_TOPICS.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-indigo-950/40 via-zinc-900/80 to-zinc-950 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-indigo-500/10 blur-3xl" />
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
            1-Month Interview Preparation Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Engineering Mastery Lab
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Understand the technology. See how it works. Write the code. Explain
            it confidently.
          </p>
        </div>

        <Link
          to="/learn/redis-fundamentals"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shadow-lg shadow-indigo-600/25 transition-all"
        >
          Start Learning <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {backendError && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          Backend API is not reachable at <code>/api</code>. Start FastAPI on
          port 8000 to persist progress, run SQL/Redis sandboxes, and save
          interview scores.
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Interview Readiness</span>
            <Target className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">
            {summary?.interview_readiness_score ?? 0}%
          </div>
          <div className="text-[11px] text-zinc-500">
            Based on mastery, interviews & teach-backs
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Topics Completed</span>
            <BookOpen className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">
            {summary?.completed_topics ?? 0} / {totalCurriculumTopics}
          </div>
          <div className="text-[11px] text-zinc-500">
            {summary?.in_progress_topics ?? 0} in progress
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">
            {summary?.current_streak_days ?? 0} days
          </div>
          <div className="text-[11px] text-zinc-500">
            Tracked in SQLite daily log
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Average Quiz Score</span>
            <Award className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">
            {summary?.average_quiz_score ?? 0}%
          </div>
          <div className="text-[11px] text-zinc-500">
            {summary?.total_interview_attempts ?? 0} interviews •{" "}
            {summary?.total_explain_attempts ?? 0} teach-backs
          </div>
        </div>
      </div>

      {/* Category Progress Chart + Revision Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
          <h2 className="text-sm font-semibold">
            Subject-Wise Confidence & Quiz Scores
          </h2>
          {summary && summary.category_summaries.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.category_summaries}>
                  <XAxis
                    dataKey="category"
                    tick={{ fill: "#a1a1aa", fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      borderColor: "#27272a",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="average_quiz_score"
                    name="Avg Quiz %"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
              Complete any lesson's Recall Test to populate your subject chart!
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <RefreshCw className="w-4 h-4 text-amber-400" />
            Weak Topics & Revision Due
          </div>
          {summary && summary.due_for_revision.length > 0 ? (
            <div className="space-y-2">
              {summary.due_for_revision.map((item) => {
                const topic = findTopicById(item.topic_id);
                return (
                  <Link
                    key={item.topic_id}
                    to={`/learn/${item.topic_id}`}
                    className="block rounded-lg border border-zinc-800 bg-zinc-950 p-3 hover:border-amber-500/40"
                  >
                    <div className="text-xs font-medium text-zinc-200">
                      {topic?.title ?? item.topic_id}
                    </div>
                    <div className="text-[11px] text-amber-400 mt-0.5">
                      Confidence: {item.confidence_score}/5 • Quiz:{" "}
                      {item.quiz_score}%
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-zinc-400 leading-relaxed">
              No overdue revisions yet. Start with Week 1 topics or jump into
              the Visual Learning Engine!
            </p>
          )}
        </div>
      </div>

      {/* Quick Launch Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            to: "/visualizations",
            title: "Visual Learning Engine",
            desc: "10 animated step-by-step internals",
          },
          {
            to: "/databases",
            title: "Database Studio",
            desc: "Live SQLite SQL & Redis CLI sandboxes",
          },
          {
            to: "/system-design",
            title: "System Design Studio",
            desc: "10 interactive architectures + failure sim",
          },
          {
            to: "/interview",
            title: "Interview Simulator",
            desc: "Timed practice + instant concept grading",
          },
        ].map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-indigo-500/40 p-4 transition-all"
          >
            <div className="text-sm font-semibold text-zinc-100">
              {card.title}
            </div>
            <div className="text-xs text-zinc-400 mt-1">{card.desc}</div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
