import { useState } from "react";
import { AlertCircle, CheckCircle2, Layers, Power } from "lucide-react";
import {
  SYSTEM_DESIGN_BLUEPRINTS,
  SYSTEM_DESIGN_CONCEPTS,
} from "../data/systemDesignData";

export function SystemDesignPage() {
  const [selectedId, setSelectedId] = useState(SYSTEM_DESIGN_BLUEPRINTS[0].id);
  const [activeComponentId, setActiveComponentId] = useState<string | null>(null);
  const [failedNodes, setFailedNodes] = useState<Record<string, boolean>>({});

  const blueprint =
    SYSTEM_DESIGN_BLUEPRINTS.find((b) => b.id === selectedId) ??
    SYSTEM_DESIGN_BLUEPRINTS[0];

  const selectedComponent =
    blueprint.components.find((c) => c.id === activeComponentId) ??
    blueprint.components[0];

  function toggleNodeFailure(nodeId: string) {
    setFailedNodes((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          System Design Learning Studio
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Learn how to think about architecture decisions, click components to
          trace requests, and simulate node failures.
        </p>
      </div>

      {/* Foundational Concepts Grid */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-indigo-400">
          <Layers className="w-4 h-4" />
          Foundational Building Blocks
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SYSTEM_DESIGN_CONCEPTS.map((c) => (
            <div
              key={c.name}
              className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-1"
            >
              <div className="text-xs font-semibold text-zinc-100">{c.name}</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10 System Blueprints Selector */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {SYSTEM_DESIGN_BLUEPRINTS.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => {
                setSelectedId(bp.id);
                setActiveComponentId(null);
                setFailedNodes({});
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                bp.id === blueprint.id
                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                  : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-100"
              }`}
            >
              {bp.title}
            </button>
          ))}
        </div>

        {/* Interactive Architecture Diagram + Failure Simulator */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold">{blueprint.title}</h2>
            <p className="text-sm text-zinc-400 mt-1">{blueprint.summary}</p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-zinc-400">
              Interactive Architecture (Click any component to inspect • Toggle
              power to simulate failure):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {blueprint.components.map((comp) => {
                const isFailed = Boolean(failedNodes[comp.id]);
                const isSelected = selectedComponent.id === comp.id;

                return (
                  <div
                    key={comp.id}
                    onClick={() => setActiveComponentId(comp.id)}
                    className={`cursor-pointer rounded-xl border p-4 space-y-2 transition-all ${
                      isFailed
                        ? "border-rose-500/60 bg-rose-500/10"
                        : isSelected
                        ? "border-indigo-500 bg-indigo-500/10"
                        : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-100">
                        {comp.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNodeFailure(comp.id);
                        }}
                        title="Simulate Component Failure"
                        className={`p-1 rounded border text-[10px] inline-flex items-center gap-1 ${
                          isFailed
                            ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                            : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-zinc-100"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        {isFailed ? "DOWN" : "ON"}
                      </button>
                    </div>
                    <p className="text-[11px] text-zinc-400">{comp.role}</p>
                    <div className="text-[11px] font-mono text-indigo-300">
                      {comp.handles}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Component Inspector */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-300">
                Component Inspector: {selectedComponent.name}
              </span>
              {failedNodes[selectedComponent.id] ? (
                <span className="inline-flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Failure Simulated
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Healthy
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-300">
              <span className="font-semibold text-zinc-100">Purpose: </span>
              {selectedComponent.role} ({selectedComponent.handles})
            </p>
            <p className="text-xs text-amber-300">
              <span className="font-semibold">What happens if it fails: </span>
              {selectedComponent.ifItFails}
            </p>
          </div>

          {/* Full Engineering Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
              <div className="font-semibold text-emerald-400 uppercase">
                Requirements
              </div>
              <div className="text-zinc-300 space-y-1">
                {blueprint.functionalRequirements.map((r) => (
                  <div key={r}>• {r}</div>
                ))}
                {blueprint.nonFunctionalRequirements.map((r) => (
                  <div key={r} className="text-zinc-400">
                    ◦ {r}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
              <div className="font-semibold text-indigo-400 uppercase">
                Request Flow
              </div>
              <ol className="list-decimal list-inside text-zinc-300 space-y-1">
                {blueprint.requestFlow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
              <div className="font-semibold text-amber-400 uppercase">
                APIs & Schema
              </div>
              {blueprint.apis.map((api) => (
                <div key={api} className="font-mono text-zinc-200">
                  {api}
                </div>
              ))}
              <div className="font-mono text-emerald-300 pt-1">
                {blueprint.dbSchema}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
              <div className="font-semibold text-rose-400 uppercase">
                Scaling, Security & Trade-offs
              </div>
              <p className="text-zinc-300">
                <span className="font-semibold">Scaling: </span>
                {blueprint.scalingAndBottlenecks}
              </p>
              <p className="text-zinc-300">
                <span className="font-semibold">Security: </span>
                {blueprint.securityNotes}
              </p>
              <p className="text-zinc-300">
                <span className="font-semibold">Trade-offs: </span>
                {blueprint.tradeOffs}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
