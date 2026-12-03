"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Send, Sparkles, Terminal } from "lucide-react";
import type { AgentConfig, AgentRuntimeState } from "@/types/office";

interface TaskCommandPanelProps {
  agent: AgentConfig;
  runtime: AgentRuntimeState;
  onDispatch: (agentId: string, prompt: string) => Promise<void>;
}

export function TaskCommandPanel({
  agent,
  runtime,
  onDispatch,
}: TaskCommandPanelProps) {
  const [prompt, setPrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBusy = runtime.status === "busy";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isBusy || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await onDispatch(agent.id, trimmed);
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to dispatch task");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Command Desk: {agent.name}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {agent.desk} · <span className="font-mono">{agent.skill}</span>
          </p>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            isBusy
              ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
              : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {isBusy ? "Busy" : "Ready"}
        </span>
      </div>

      {agent.behavior && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-xs text-cyan-200/90">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span>{agent.behavior}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-3 space-y-3">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          disabled={isBusy || submitting}
          placeholder={`Instruct ${agent.name} (hermes chat --skill ${agent.skill} -p "...")`}
          className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-60"
        />

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-slate-500">
            cwd: workspace
          </span>
          <button
            type="submit"
            disabled={!prompt.trim() || isBusy || submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting || isBusy ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {isBusy ? "Agent Working..." : "Dispatching..."}
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Send Command
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
