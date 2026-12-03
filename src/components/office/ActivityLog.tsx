"use client";

import { useEffect, useRef, useState } from "react";
import { Activity } from "lucide-react";
import type { ActivityLogEntry } from "@/types/office";

interface ActivityLogProps {
  logs: ActivityLogEntry[];
  selectedAgentId: string;
  selectedAgentName: string;
}

const TYPE_STYLES: Record<ActivityLogEntry["type"], string> = {
  dispatch: "text-cyan-300",
  stdout: "text-slate-200",
  stderr: "text-amber-300",
  system: "text-slate-400",
  done: "text-emerald-300",
  error: "text-rose-300",
};

export function ActivityLog({
  logs,
  selectedAgentId,
  selectedAgentName,
}: ActivityLogProps) {
  const [filterSelected, setFilterSelected] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const visibleLogs = filterSelected
    ? logs.filter((entry) => entry.agentId === selectedAgentId)
    : logs;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleLogs.length]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            Activity &amp; Comms Log
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setFilterSelected((prev) => !prev)}
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
            filterSelected
              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
              : "border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-600"
          }`}
        >
          {filterSelected ? `Only: ${selectedAgentName}` : "All Agents"}
        </button>
      </div>

      <div className="mt-3 h-64 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950/80 p-3 font-mono text-xs">
        {visibleLogs.length === 0 ? (
          <p className="py-6 text-center text-slate-500">No log entries yet.</p>
        ) : (
          <div className="space-y-2">
            {visibleLogs.map((entry) => (
              <div key={entry.id} className="leading-relaxed">
                <span className="text-slate-500">
                  [{new Date(entry.timestamp).toLocaleTimeString()}]
                </span>{" "}
                <span className="font-semibold text-cyan-400">
                  {entry.agentName}
                </span>{" "}
                <span className="text-slate-500">({entry.skill})</span>:{" "}
                <span className={`whitespace-pre-wrap ${TYPE_STYLES[entry.type]}`}>
                  {entry.message}
                </span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
