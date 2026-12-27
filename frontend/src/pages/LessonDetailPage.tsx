import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  PlayCircle,
  Save,
  Sparkles,
} from "lucide-react";
import { findTopicById } from "../data/curriculumData";
import { CodeBlock } from "../components/common/CodeBlock";
import {
  fetchAllTopicProgress,
  saveTopicProgress,
} from "../services/apiClient";
import type { TopicStatus } from "../types/curriculum";

/**
 * 12-Step Structured Lesson Engine.
 * Renders: WHAT, WHY, WHERE, HOW, NATIVE IMPLEMENTATION, VISUALIZATION LINK,
 * PRACTICAL EXAMPLE, COMPARISON, ADVANTAGES & LIMITATIONS, INTERVIEW QUESTIONS,
 * ANSWER PRACTICE, and RECALL TEST with SQLite persistence.
 */
export function LessonDetailPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = findTopicById(topicId);

  const [status, setStatus] = useState<TopicStatus>("in_progress");
  const [confidence, setConfidence] = useState<number>(3);
  const [notes, setNotes] = useState<string>("");
  const [saveMessage, setSaveMessage] = useState<string>("");

  // Interview Answer Practice state
  const [practiceAnswer, setPracticeAnswer] = useState("");
  const [showInterviewSolution, setShowInterviewSolution] = useState(false);

  // Recall Test state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  useEffect(() => {
    setPracticeAnswer("");
    setShowInterviewSolution(false);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    setSaveMessage("");

    if (!topic) return;
    fetchAllTopicProgress()
      .then((records) => {
        const existing = records.find((r) => r.topic_id === topic.id);
        if (existing) {
          setStatus(existing.status);
          setConfidence(existing.confidence_score);
          setNotes(existing.notes);
          if (existing.quiz_score > 0) {
            setQuizScore(existing.quiz_score);
          }
        }
      })
      .catch(() => {});
  }, [topic?.id]);

  if (!topic) {
    return (
      <div className="p-8 rounded-xl border border-zinc-800 bg-zinc-900/50 text-center space-y-3">
        <p className="text-zinc-300">Topic not found.</p>
        <Link to="/learn" className="text-sm text-indigo-400 hover:underline">
          ← Back to Curriculum
        </Link>
      </div>
    );
  }

  async function handleSaveProgress(nextStatus?: TopicStatus, computedQuiz?: number) {
    if (!topic) return;
    const statusToSave = nextStatus ?? status;
    try {
      await saveTopicProgress({
        topic_id: topic.id,
        category: topic.category,
        status: statusToSave,
        confidence_score: confidence,
        quiz_score: computedQuiz ?? quizScore ?? undefined,
        notes,
      });
      setStatus(statusToSave);
      setSaveMessage("Saved to local SQLite database!");
      setTimeout(() => setSaveMessage(""), 2500);
    } catch {
      setSaveMessage("Could not reach backend API (is FastAPI running on port 8000?).");
    }
  }

  function handleSubmitRecallTest() {
    if (!topic) return;
    let correctCount = 0;
    topic.recallTest.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount += 1;
      }
    });
    const percent = Math.round((correctCount / topic.recallTest.length) * 100);
    setQuizScore(percent);
    setQuizSubmitted(true);
    const autoStatus: TopicStatus = percent >= 70 ? "completed" : "needs_revision";
    void handleSaveProgress(autoStatus, percent);
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header & Dependency Map */}
      <div className="space-y-4">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Curriculum
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-indigo-400 mb-1">
              {topic.category} • Week {topic.weekNumber} • ~{topic.estimatedMinutes} min
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {topic.title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {topic.visualizationId && (
              <Link
                to={`/visualizations?viz=${topic.visualizationId}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-medium hover:bg-indigo-500/30"
              >
                <PlayCircle className="w-4 h-4" />
                Open Animation
              </Link>
            )}
            {topic.interactiveSandbox === "sql" && (
              <Link
                to="/databases"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-medium hover:bg-emerald-500/30"
              >
                <Sparkles className="w-4 h-4" />
                Try Live SQL Sandbox
              </Link>
            )}
            {topic.interactiveSandbox === "redis" && (
              <Link
                to="/databases?tab=redis"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-medium hover:bg-emerald-500/30"
              >
                <Sparkles className="w-4 h-4" />
                Try Live Redis CLI
              </Link>
            )}
          </div>
        </div>

        {/* Concept Dependency Map */}
        {(topic.prerequisites.length > 0 || topic.leadsTo.length > 0) && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-zinc-400 font-medium">
              <GitBranch className="w-4 h-4 text-indigo-400" />
              Concept Dependency Map:
            </div>
            {topic.prerequisites.map((preId) => {
              const pre = findTopicById(preId);
              return (
                <Link
                  key={preId}
                  to={`/learn/${preId}`}
                  className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 hover:text-indigo-300"
                >
                  Prereq: {pre?.title ?? preId}
                </Link>
              );
            })}
            {topic.leadsTo.map((nextId) => {
              const next = findTopicById(nextId);
              return (
                <Link
                  key={nextId}
                  to={`/learn/${nextId}`}
                  className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20"
                >
                  Next → {next?.title ?? nextId}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Steps 1-4: WHAT, WHY, WHERE, HOW */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            1. WHAT — What is it?
          </div>
          <p className="text-sm text-zinc-200 leading-relaxed">{topic.whatIsIt}</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            2. WHY — Problem It Solves
          </div>
          <p className="text-sm text-zinc-200 leading-relaxed">{topic.whyCreated}</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            3. WHERE — Real-World Usage
          </div>
          <ul className="list-disc list-inside text-sm text-zinc-200 space-y-1">
            {topic.whereUsed.map((place) => (
              <li key={place}>{place}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            4. HOW — Internal Working
          </div>
          <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
            {topic.howItWorksInternally}
          </p>
        </div>
      </section>

      {/* Step 5: NATIVE IMPLEMENTATION */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          5. Native Implementation & Execution
        </h2>
        {topic.nativeExamples.map((ex) => (
          <CodeBlock
            key={ex.title}
            title={ex.title}
            language={ex.language}
            code={ex.code}
            expectedOutput={ex.expectedOutput}
            explanation={ex.lineByLineExplanation}
          />
        ))}
      </section>

      {/* Step 7: PRACTICAL EXAMPLE */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          7. Practical Engineering Scenario
        </div>
        <h3 className="text-base font-semibold">{topic.practicalScenarioTitle}</h3>
        <p className="text-sm text-zinc-300 leading-relaxed">
          {topic.practicalScenarioDescription}
        </p>
        <CodeBlock
          title="Production Pattern"
          language="text"
          code={topic.practicalScenarioCode}
        />
      </section>

      {/* Step 8 & 9: COMPARISON, ADVANTAGES, LIMITATIONS, MISCONCEPTIONS */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          8. Comparisons, Trade-offs & Misconceptions
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {topic.comparisons.map((comp) => (
            <div
              key={comp.technology}
              className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-zinc-100">
                  {comp.technology}
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  {comp.keyDifference}
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-md bg-zinc-800 text-indigo-300 shrink-0">
                Use: {comp.whenToUse}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-2">
            <div className="text-xs font-semibold text-emerald-400 uppercase">
              Advantages
            </div>
            <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1">
              {topic.advantages.map((adv) => (
                <li key={adv}>{adv}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-400 uppercase">
              Limitations
            </div>
            <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1">
              {topic.limitations.map((lim) => (
                <li key={lim}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>

        {topic.commonMisconceptions.length > 0 && (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 uppercase">
              <AlertTriangle className="w-3.5 h-3.5" />
              Common Misconceptions
            </div>
            {topic.commonMisconceptions.map((m) => (
              <p key={m} className="text-xs text-zinc-300">
                • {m}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Step 10 & 11: INTERVIEW QUESTION & ANSWER PRACTICE */}
      {topic.interviewQuestions.length > 0 && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            10 & 11. Fresher Interview Practice (Answer Before Viewing Solution)
          </div>
          <p className="text-base font-medium text-zinc-100">
            {topic.interviewQuestions[0].question}
          </p>
          <textarea
            rows={4}
            value={practiceAnswer}
            onChange={(e) => setPracticeAnswer(e.target.value)}
            placeholder="Type your explanation here in your own words before revealing the model answer..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowInterviewSolution(true)}
              disabled={practiceAnswer.trim().length < 10}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-medium text-white transition-colors"
            >
              Submit & Reveal Model Answer
            </button>
            <span className="text-xs text-zinc-500">
              Write at least 10 characters first to unlock the answer.
            </span>
          </div>

          {showInterviewSolution && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2 text-sm">
              <div className="font-semibold text-emerald-400 text-xs uppercase">
                Expected Interview Answer
              </div>
              <p className="text-zinc-200 leading-relaxed">
                {topic.interviewQuestions[0].expectedAnswer}
              </p>
              <div className="text-xs text-zinc-400 pt-1">
                <span className="font-semibold text-indigo-300">Follow-up: </span>
                {topic.interviewQuestions[0].followUpQuestion}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Step 12: RECALL TEST */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          12. Recall Test (Verify Understanding)
        </div>
        {topic.recallTest.map((q, qIdx) => (
          <div key={q.question} className="space-y-2">
            <p className="text-sm font-medium text-zinc-100">
              {qIdx + 1}. {q.question}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((opt, oIdx) => {
                const isSelected = selectedAnswers[qIdx] === oIdx;
                const isCorrect = q.correctIndex === oIdx;
                let style = "border-zinc-800 bg-zinc-950 text-zinc-300";
                if (quizSubmitted) {
                  if (isCorrect) {
                    style = "border-emerald-500/50 bg-emerald-500/15 text-emerald-200";
                  } else if (isSelected && !isCorrect) {
                    style = "border-rose-500/50 bg-rose-500/15 text-rose-200";
                  }
                } else if (isSelected) {
                  style = "border-indigo-500 bg-indigo-500/15 text-indigo-200";
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                    }
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizSubmitted && (
              <p className="text-xs text-zinc-400 pt-1">{q.explanation}</p>
            )}
          </div>
        ))}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleSubmitRecallTest}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
          >
            <CheckCircle2 className="w-4 h-4" />
            Check Recall Test & Save Score
          </button>
          {quizScore !== null && (
            <span className="text-sm font-semibold text-emerald-400">
              Score: {quizScore}%
            </span>
          )}
        </div>
      </section>

      {/* Progress & Notes Persistence */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">Track Mastery & Notes</h3>
            <p className="text-xs text-zinc-400">
              Saved permanently to SQLite for spaced repetition.
            </p>
          </div>
          {saveMessage && (
            <span className="text-xs text-emerald-400 font-medium">
              {saveMessage}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TopicStatus)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed (Understood)</option>
              <option value="needs_revision">Needs Revision</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Confidence (1 = Low, 5 = Interview Ready): {confidence}/5
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>

        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Personal notes or tricky edge cases to remember..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-100"
        />

        <button
          type="button"
          onClick={() => void handleSaveProgress()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
        >
          <Save className="w-4 h-4" />
          Save Topic Progress
        </button>
      </section>
    </div>
  );
}
