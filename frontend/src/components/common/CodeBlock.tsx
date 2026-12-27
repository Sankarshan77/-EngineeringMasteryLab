import { useState } from "react";
import { Check, Copy, Play, Terminal } from "lucide-react";

interface CodeBlockProps {
  title?: string;
  language: string;
  code: string;
  expectedOutput?: string;
  explanation?: string;
}

/**
 * Reusable Native-Language Code & Command Block.
 *
 * Displays authentic syntax/commands with a copy button and an optional
 * "Show Output" toggle so learners can inspect actual execution results.
 */
export function CodeBlock({
  title,
  language,
  code,
  expectedOutput,
  explanation,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [showOutput, setShowOutput] = useState(Boolean(expectedOutput));

  async function handleCopyCode() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 bg-zinc-950/60">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-xs font-medium text-zinc-200">
            {title || "Native Example"}
          </span>
          <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
            {language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {expectedOutput && (
            <button
              type="button"
              onClick={() => setShowOutput(!showOutput)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
            >
              <Play className="w-3 h-3" />
              {showOutput ? "Hide Output" : "Show Output"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="p-4 text-xs sm:text-sm leading-relaxed overflow-x-auto text-zinc-100 font-mono">
        <code>{code}</code>
      </pre>

      {expectedOutput && showOutput && (
        <div className="border-t border-zinc-800 bg-zinc-950/90 px-4 py-3">
          <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold mb-1">
            Expected Output
          </div>
          <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
            {expectedOutput}
          </pre>
        </div>
      )}

      {explanation && (
        <div className="border-t border-zinc-800/80 bg-zinc-900/50 px-4 py-2.5 text-xs text-zinc-300 leading-relaxed">
          <span className="font-semibold text-indigo-300">How it works: </span>
          {explanation}
        </div>
      )}
    </div>
  );
}
