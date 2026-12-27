import { useState } from "react";
import { Cpu, Send } from "lucide-react";
import { ALL_CURRICULUM_TOPICS } from "../data/curriculumData";
import {
  evaluateExplainIt,
  type ExplainItEvaluationResult,
} from "../services/apiClient";

export function ExplainItPage() {
  const [selectedTopicId, setSelectedTopicId] = useState(
    ALL_CURRICULUM_TOPICS[0].id
  );
  const [explanation, setExplanation] = useState("");
  const [result, setResult] = useState<ExplainItEvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const topic =
    ALL_CURRICULUM_TOPICS.find((t) => t.id === selectedTopicId) ??
    ALL_CURRICULUM_TOPICS[0];

  async function handleSubmit() {
    if (explanation.trim().length < 10) return;
    setLoading(true);
    try {
      const res = await evaluateExplainIt({
        topic_id: topic.id,
        topic_title: topic.title,
        learner_explanation: explanation,
        required_concepts: topic.explainItRequiredConcepts,
        reference_explanation: topic.explainItReference,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Explain It Yourself Mode
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Teach a concept back in your own words as if explaining to another
          fresher. Build a real mental model instead of memorizing definitions.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">
            Select Topic to Explain
          </label>
          <select
            value={selectedTopicId}
            onChange={(e) => {
              setSelectedTopicId(e.target.value);
              setExplanation("");
              setResult(null);
            }}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
          >
            {ALL_CURRICULUM_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.category}] {t.title}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
            <Cpu className="w-4 h-4" />
            Teach-Back Prompt
          </div>
          <p className="text-sm font-medium text-zinc-100">
            {topic.explainItPrompt}
          </p>
        </div>

        <textarea
          rows={5}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Explain it without looking at your notes! Use 'because' and 'for example' to connect how it works..."
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={loading || explanation.trim().length < 10}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-medium text-white"
        >
          <Send className="w-3.5 h-3.5" />
          {loading ? "Evaluating..." : "Evaluate My Explanation"}
        </button>

        {result && (
          <div className="space-y-4 pt-4 border-t border-zinc-800">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Overall</div>
                <div className="text-lg font-bold text-indigo-300">
                  {result.overall_score}%
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Accuracy</div>
                <div className="text-lg font-bold text-emerald-300">
                  {result.accuracy_score}%
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Clarity</div>
                <div className="text-lg font-bold text-amber-300">
                  {result.clarity_score}%
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] text-zinc-400">Interview Ready</div>
                <div className="text-lg font-bold text-zinc-100">
                  {result.ready_for_interview ? "Yes" : "Keep Practicing"}
                </div>
              </div>
            </div>

            <p className="text-sm text-zinc-200">{result.feedback_message}</p>
            <p className="text-xs text-amber-300">{result.mental_model_tip}</p>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
              <div className="text-xs font-semibold text-emerald-400">
                Reference Mental Model
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {topic.explainItReference}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
