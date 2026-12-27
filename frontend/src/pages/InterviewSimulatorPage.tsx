import { useEffect, useState } from "react";
import { Clock, Send, Sparkles } from "lucide-react";
import {
  ALL_INTERVIEW_QUESTIONS,
  INTERVIEW_CATEGORIES,
} from "../data/interviewQuestionsData";
import {
  evaluateInterviewAnswer,
  type InterviewEvaluationResult,
} from "../services/apiClient";

export function InterviewSimulatorPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [evaluation, setEvaluation] =
    useState<InterviewEvaluationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredQuestions = ALL_INTERVIEW_QUESTIONS.filter((q) => {
    const catMatch =
      selectedCategory === "All" || q.category === selectedCategory;
    const diffMatch = difficulty === "All" || q.difficulty === difficulty;
    return catMatch && diffMatch;
  });

  const activeQuestion =
    filteredQuestions[questionIndex % Math.max(1, filteredQuestions.length)];

  useEffect(() => {
    setElapsedSeconds(0);
    setEvaluation(null);
    setUserAnswer("");
  }, [activeQuestion?.id]);

  useEffect(() => {
    if (evaluation) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [evaluation, activeQuestion?.id]);

  async function handleSubmitAnswer() {
    if (!activeQuestion || userAnswer.trim().length < 5) return;
    setIsSubmitting(true);
    try {
      const result = await evaluateInterviewAnswer({
        question_id: activeQuestion.id,
        category: activeQuestion.category,
        difficulty: activeQuestion.difficulty,
        question_text: activeQuestion.question,
        user_answer: userAnswer,
        expected_keywords: activeQuestion.expectedKeywords,
        expected_answer: activeQuestion.expectedAnswer,
        time_taken_seconds: elapsedSeconds,
      });
      setEvaluation(result);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Technical Interview Simulator
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Answer before seeing the solution. Evaluated on technical accuracy,
          key concepts, and clarity.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setQuestionIndex(0);
          }}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100"
        >
          {INTERVIEW_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              Category: {cat}
            </option>
          ))}
        </select>

        <select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setQuestionIndex(0);
          }}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100"
        >
          <option value="All">Difficulty: All</option>
          <option value="Beginner">Beginner</option>
          <option value="Basic Intermediate">Basic Intermediate</option>
          <option value="Intermediate">Intermediate</option>
        </select>

        <button
          type="button"
          onClick={() => setQuestionIndex((i) => i + 1)}
          className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-300"
        >
          Next Question ({filteredQuestions.length} available) →
        </button>
      </div>

      {activeQuestion ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {activeQuestion.category} • {activeQuestion.difficulty}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-zinc-400">
              <Clock className="w-3.5 h-3.5" />
              {elapsedSeconds}s / {activeQuestion.timeLimitSeconds}s
            </span>
          </div>

          <h2 className="text-lg font-semibold text-zinc-100 leading-snug">
            {activeQuestion.question}
          </h2>

          <textarea
            rows={5}
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            disabled={Boolean(evaluation)}
            placeholder="Explain your answer clearly in your own words (include how it works internally and why)..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />

          {!evaluation && (
            <button
              type="button"
              onClick={() => void handleSubmitAnswer()}
              disabled={isSubmitting || userAnswer.trim().length < 5}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-medium text-white"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Evaluating..." : "Submit Answer & Evaluate"}
            </button>
          )}

          {evaluation && (
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
                  <Sparkles className="w-4 h-4" />
                  Evaluation Score: {evaluation.score_percent}%
                </div>
                <button
                  type="button"
                  onClick={() => setQuestionIndex((i) => i + 1)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200"
                >
                  Try Another Question →
                </button>
              </div>

              <p className="text-sm text-zinc-200">
                {evaluation.feedback_summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1">
                  <div className="font-semibold text-emerald-400">
                    Concepts Covered
                  </div>
                  <div className="text-zinc-300">
                    {evaluation.matched_keywords.length > 0
                      ? evaluation.matched_keywords.join(", ")
                      : "None matched yet"}
                  </div>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-1">
                  <div className="font-semibold text-amber-400">
                    What You Missed
                  </div>
                  <div className="text-zinc-300">
                    {evaluation.missed_keywords.length > 0
                      ? evaluation.missed_keywords.join(", ")
                      : "Great coverage!"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
                <div className="text-xs font-semibold text-emerald-400 uppercase">
                  Improved Interview-Ready Answer
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {evaluation.improved_answer}
                </p>
                <div className="text-xs text-indigo-300 pt-2">
                  Follow-up question: {activeQuestion.followUpQuestion}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-zinc-800 text-sm text-zinc-400">
          No questions match this filter. Try selecting "All" difficulties.
        </div>
      )}
    </div>
  );
}
