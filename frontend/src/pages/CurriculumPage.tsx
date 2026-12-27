import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, RefreshCw, Sparkles } from "lucide-react";
import {
  ALL_CURRICULUM_TOPICS,
  CURRICULUM_CATEGORIES,
} from "../data/curriculumData";
import { fetchAllTopicProgress } from "../services/apiClient";
import type { CurriculumCategory, TopicProgressRecord } from "../types/curriculum";

export function CurriculumPage() {
  const [selectedCategory, setSelectedCategory] = useState<CurriculumCategory | "All">("All");
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});

  useEffect(() => {
    fetchAllTopicProgress()
      .then((records) => {
        const mapped: Record<string, TopicProgressRecord> = {};
        for (const rec of records) {
          mapped[rec.topic_id] = rec;
        }
        setProgressMap(mapped);
      })
      .catch(() => {
        // Backend might still be starting; fail gracefully without crashing UI.
      });
  }, []);

  const visibleTopics =
    selectedCategory === "All"
      ? ALL_CURRICULUM_TOPICS
      : ALL_CURRICULUM_TOPICS.filter((t) => t.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Native-Language Engineering Curriculum
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Every topic is taught in its own native syntax/commands, with internal
          mechanics, visualizations, comparisons, and recall tests.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("All")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            selectedCategory === "All"
              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
              : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-100"
          }`}
        >
          All ({ALL_CURRICULUM_TOPICS.length})
        </button>
        {CURRICULUM_CATEGORIES.map((category) => {
          const count = ALL_CURRICULUM_TOPICS.filter(
            (t) => t.category === category
          ).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedCategory === category
                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                  : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-100"
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      {/* Topic Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleTopics.map((topic) => {
          const progress = progressMap[topic.id];
          const status = progress?.status ?? "not_started";

          return (
            <Link
              key={topic.id}
              to={`/learn/${topic.id}`}
              className="group rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:border-indigo-500/40 p-5 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {topic.category} • Week {topic.weekNumber}
                  </span>
                  {status === "completed" && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                  {status === "needs_revision" && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Needs Revision
                    </span>
                  )}
                </div>

                <h2 className="text-base font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">
                  {topic.title}
                </h2>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {topic.whatIsIt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-800/70 text-xs text-zinc-400">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {topic.estimatedMinutes}m
                  </span>
                  {topic.visualizationId && (
                    <span className="inline-flex items-center gap-1 text-indigo-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      Animated Visual
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-indigo-400 font-medium">
                  Study <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
