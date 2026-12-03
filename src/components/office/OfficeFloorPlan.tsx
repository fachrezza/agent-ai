"use client";

import { Building2 } from "lucide-react";
import { AGENTS, DIVISIONS } from "@/lib/agents";
import type { AgentRuntimeState } from "@/types/office";
import { AgentCard } from "./AgentCard";

interface OfficeFloorPlanProps {
  agentStates: Record<string, AgentRuntimeState>;
  selectedAgentId: string;
  onSelectAgent: (agentId: string) => void;
}

const ROOM_ACCENTS: Record<string, string> = {
  cyan: "border-cyan-500/25 bg-gradient-to-b from-cyan-950/20 to-slate-950/60",
  violet:
    "border-violet-500/25 bg-gradient-to-b from-violet-950/20 to-slate-950/60",
  emerald:
    "border-emerald-500/25 bg-gradient-to-b from-emerald-950/20 to-slate-950/60",
  amber:
    "border-amber-500/25 bg-gradient-to-b from-amber-950/20 to-slate-950/60",
};

const ROOM_BADGES: Record<string, string> = {
  cyan: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  violet: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  amber: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

export function OfficeFloorPlan({
  agentStates,
  selectedAgentId,
  onSelectAgent,
}: OfficeFloorPlanProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            HQ Floor Plan — 4 Divisions / 9 Agents
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          Click any desk to assign a task
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {DIVISIONS.map((division) => {
          const divisionAgents = AGENTS.filter(
            (a) => a.divisionId === division.id
          );
          const busyCount = divisionAgents.filter(
            (a) => agentStates[a.id]?.status === "busy"
          ).length;

          return (
            <div
              key={division.id}
              className={`rounded-2xl border p-4 backdrop-blur-sm ${
                ROOM_ACCENTS[division.accent] ||
                "border-slate-800 bg-slate-900/50"
              }`}
            >
              <div className="mb-3.5 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        ROOM_BADGES[division.accent] ||
                        "border-slate-700 bg-slate-800 text-slate-300"
                      }`}
                    >
                      {division.roomLabel}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-100">
                      {division.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {division.description}
                  </p>
                </div>

                {busyCount > 0 && (
                  <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                    {busyCount} working
                  </span>
                )}
              </div>

              <div
                className={`grid gap-3 ${
                  divisionAgents.length >= 3
                    ? "grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3"
                    : "grid-cols-1 sm:grid-cols-2"
                }`}
              >
                {divisionAgents.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    runtime={agentStates[agent.id] || { status: "online" }}
                    selected={selectedAgentId === agent.id}
                    onSelect={onSelectAgent}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
