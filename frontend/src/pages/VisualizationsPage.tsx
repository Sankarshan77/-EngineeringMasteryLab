import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { VISUALIZATIONS } from "../data/visualizationsData";

export function VisualizationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get("viz") || VISUALIZATIONS[0].id;

  const [selectedVizId, setSelectedVizId] = useState(initialId);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  const activeViz =
    VISUALIZATIONS.find((v) => v.id === selectedVizId) ?? VISUALIZATIONS[0];
  const currentStep = activeViz.steps[stepIndex] ?? activeViz.steps[0];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [selectedVizId]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.round(2400 / speedMultiplier);
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= activeViz.steps.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, speedMultiplier, activeViz.steps.length]);

  function selectVisualization(id: string) {
    setSelectedVizId(id);
    setSearchParams({ viz: id });
  }

  function getHighlightClasses(color?: string, active?: boolean) {
    if (!active) {
      return "border-zinc-800/90 bg-zinc-950/70 text-zinc-400";
    }
    if (color === "emerald") {
      return "border-emerald-400/70 bg-gradient-to-br from-emerald-500/20 to-emerald-950/40 text-emerald-100 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/30";
    }
    if (color === "amber") {
      return "border-amber-400/70 bg-gradient-to-br from-amber-500/20 to-amber-950/40 text-amber-100 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/30";
    }
    if (color === "rose") {
      return "border-rose-400/70 bg-gradient-to-br from-rose-500/20 to-rose-950/40 text-rose-100 shadow-lg shadow-rose-500/20 ring-1 ring-rose-400/30";
    }
    return "border-indigo-400/70 bg-gradient-to-br from-indigo-500/20 to-indigo-950/40 text-indigo-100 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-400/30";
  }

  // Calculate normalized positions for the animated SVG packet highway
  const nodeCount = currentStep.nodes.length;
  const fromIdx = currentStep.packetFromIndex ?? 0;
  const toIdx = currentStep.packetToIndex ?? Math.min(1, nodeCount - 1);
  const hasPacket = Boolean(currentStep.packetLabel);
  const fromPercent = ((fromIdx + 0.5) / nodeCount) * 100;
  const toPercent = ((toIdx + 0.5) / nodeCount) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Visual Learning Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            See How Systems Work Internally
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Watch live packet flow, memory allocation, event loops, and B-Tree
            lookups step by step.
          </p>
        </div>
      </div>

      {/* Visualization Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {VISUALIZATIONS.map((viz) => (
          <button
            key={viz.id}
            type="button"
            onClick={() => selectVisualization(viz.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              viz.id === activeViz.id
                ? "bg-indigo-500/20 text-indigo-200 border-indigo-400/50 shadow-sm shadow-indigo-500/20"
                : "bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-100 hover:border-zinc-700"
            }`}
          >
            {viz.title.split(",")[0].split("(")[0].trim()}
          </button>
        ))}
      </div>

      {/* Main Interactive Animation Stage */}
      <div className="relative rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900/90 to-zinc-950 p-6 space-y-6 overflow-hidden">
        {/* Subtle ambient glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-indigo-500/10 blur-3xl rounded-full" />

        {/* Top Bar + Controls */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
              {activeViz.category}
            </span>
            <h2 className="text-lg font-semibold mt-0.5 text-zinc-100">
              {activeViz.title}
            </h2>
            <p className="text-xs text-zinc-400">{activeViz.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIndex((p) => Math.max(0, p - 1))}
              disabled={stepIndex === 0}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              title="Previous Step"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIndex >= activeViz.steps.length - 1) {
                  setStepIndex(0);
                }
                setIsPlaying(!isPlaying);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shadow-md shadow-indigo-600/25"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Play Animation
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setStepIndex((p) => Math.min(activeViz.steps.length - 1, p + 1))
              }
              disabled={stepIndex >= activeViz.steps.length - 1}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              title="Next Step"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(0);
              }}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <select
              value={speedMultiplier}
              onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-300"
              aria-label="Animation Speed"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
          </div>
        </div>

        {/* Step Progress Dots */}
        <div className="flex items-center gap-2">
          {activeViz.steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(idx);
              }}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                idx <= stepIndex ? "bg-indigo-500" : "bg-zinc-800"
              }`}
              title={s.title}
            />
          ))}
        </div>

        {/* Animated Architecture Nodes */}
        <div className="relative pt-2 pb-1">
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              nodeCount === 2
                ? "lg:grid-cols-2"
                : nodeCount === 3
                ? "lg:grid-cols-3"
                : "lg:grid-cols-4"
            } gap-4`}
          >
            {currentStep.nodes.map((node, idx) => (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0.75, y: 6 }}
                animate={{
                  opacity: 1,
                  y: node.active ? -4 : 0,
                  scale: node.active ? 1.02 : 1,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className={`relative rounded-xl border p-4 space-y-2.5 transition-colors ${getHighlightClasses(
                  node.highlightColor,
                  node.active
                )}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        node.active
                          ? "bg-emerald-400 animate-ping"
                          : "bg-zinc-600"
                      }`}
                    />
                    <span className="text-xs font-semibold">{node.label}</span>
                  </div>
                  <span className="text-[10px] font-mono opacity-60">
                    #{idx + 1}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${node.id}-${node.detail}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-xs font-mono leading-relaxed break-words rounded-lg bg-black/30 px-2.5 py-2 border border-white/5"
                  >
                    {node.detail}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          {/* Real Animated SVG Packet Highway */}
          <div className="hidden lg:block relative h-14 mt-3 rounded-xl border border-zinc-800/70 bg-zinc-950/80 overflow-hidden px-4">
            <svg className="w-full h-full" preserveAspectRatio="none">
              <line
                x1="5%"
                y1="50%"
                x2="95%"
                y2="50%"
                stroke="#27272a"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>

            {hasPacket && (
              <motion.div
                key={`packet-${activeViz.id}-${stepIndex}`}
                initial={{ left: `${fromPercent}%`, opacity: 0.4, scale: 0.9 }}
                animate={{ left: `${toPercent}%`, opacity: 1, scale: 1 }}
                transition={{
                  duration: 1.1 / speedMultiplier,
                  ease: "easeInOut",
                }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/25 border border-indigo-400/60 text-xs font-mono text-indigo-200 shadow-lg shadow-indigo-500/30 whitespace-nowrap"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {currentStep.packetLabel}
              </motion.div>
            )}
          </div>
        </div>

        {/* Specialized Live Visualizers for Key Internals */}
        {activeViz.id === "js-event-loop" && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4 flex items-center gap-4">
            <motion.div
              animate={{ rotate: isPlaying ? 360 : 0 }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              className="w-10 h-10 rounded-full border-2 border-dashed border-indigo-400 flex items-center justify-center shrink-0"
            >
              <Cpu className="w-4 h-4 text-indigo-300" />
            </motion.div>
            <div className="text-xs text-zinc-300">
              <span className="font-semibold text-indigo-300">
                Event Loop Rule:{" "}
              </span>
              Drain 100% of the <strong className="text-emerald-300">Microtask Queue</strong> (Promises)
              every time the Call Stack empties, before picking 1 task from the{" "}
              <strong className="text-amber-300">Callback Queue</strong>.
            </div>
          </div>
        )}

        {/* Current Step Explanation + Native Command */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`explain-${activeViz.id}-${stepIndex}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">
                {currentStep.title}
              </h3>
              <span className="text-xs font-mono text-zinc-500">
                Step {stepIndex + 1} / {activeViz.steps.length}
              </span>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {currentStep.explanation}
            </p>
            <pre className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-emerald-300 overflow-x-auto">
              {currentStep.nativeCommandOrCode}
            </pre>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
