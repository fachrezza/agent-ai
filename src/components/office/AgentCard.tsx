"use client";

import {
  Bot,
  Briefcase,
  Code2,
  Cpu,
  Eye,
  Monitor,
  Palette,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";
import type { AgentConfig, AgentRuntimeState } from "@/types/office";

const AGENT_ICONS: Record<string, typeof Bot> = {
  manager: Bot,
  pm: Briefcase,
  researcher: Search,
  uiux: Palette,
  backend: Server,
  frontend: Code2,
  devops: Cpu,
  qa: ShieldCheck,
  reviewer: Eye,
};

interface AgentCardProps {
  agent: AgentConfig;
  runtime: AgentRuntimeState;
  selected: boolean;
  onSelect: (agentId: string) => void;
}

export function AgentCard({
  agent,
  runtime,
  selected,
  onSelect,
}: AgentCardProps) {
  const Icon = AGENT_ICONS[agent.id] || Bot;
  const isBusy = runtime.status === "busy";
  const isError = runtime.status === "error";

  const statusBadge = isBusy
    ? {
        label: "Busy / Working",
        dot: "bg-amber-400 animate-ping",
        solidDot: "bg-amber-400",
        pill: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      }
    : isError
      ? {
          label: "Error",
          dot: "",
          solidDot: "bg-rose-400",
          pill: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        }
      : {
          label: "Online",
          dot: "",
          solidDot: "bg-emerald-400",
          pill: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        };

  return (
    <button
      type="button"
      onClick={() => onSelect(agent.id)}
      className={`group relative w-full rounded-xl border p-3.5 text-left transition-all duration-200 ${
        selected
          ? "border-cyan-400/70 bg-slate-900/95 shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)]"
          : isBusy
            ? "border-amber-500/40 bg-slate-900/80 hover:border-amber-400/70"
            : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              selected
                ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                : isBusy
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                  : "border-slate-700 bg-slate-800/80 text-slate-300 group-hover:text-cyan-300"
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-slate-100">
                {agent.name}
              </span>
            </div>
            <p className="truncate font-mono text-[11px] text-slate-400">
              {agent.skill}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusBadge.pill}`}
        >
          <span className="relative flex h-1.5 w-1.5">
            {statusBadge.dot && (
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${statusBadge.dot}`}
              />
            )}
            <span
              className={`relative inline-flex h-1.5 w-1.5 rounded-full ${statusBadge.solidDot}`}
            />
          </span>
          {statusBadge.label}
        </span>
      </div>

      <p className="mt-2.5 line-clamp-2 text-xs text-slate-300">{agent.role}</p>

      <div className="mt-3 flex items-center gap-1.5 border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
        <Monitor className="h-3 w-3 shrink-0 text-slate-500" />
        <span className="truncate">{agent.desk}</span>
      </div>

      {isBusy && runtime.currentTask && (
        <div className="mt-2 truncate rounded-md bg-amber-500/10 px-2 py-1 font-mono text-[10px] text-amber-200/90">
          &gt; {runtime.currentTask}
        </div>
      )}
    </button>
  );
}
