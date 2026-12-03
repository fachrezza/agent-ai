"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { KeyRound, RefreshCw, ShieldAlert } from "lucide-react";
import { ActivityLog } from "@/components/office/ActivityLog";
import { OfficeFloorPlan } from "@/components/office/OfficeFloorPlan";
import { TaskCommandPanel } from "@/components/office/TaskCommandPanel";
import { WorkspaceExplorer } from "@/components/office/WorkspaceExplorer";
import { AGENT_MAP, AGENTS } from "@/lib/agents";
import type {
  ActivityLogEntry,
  AgentRuntimeState,
  OfficeStatusResponse,
  WorkspaceNode,
} from "@/types/office";

const POLL_INTERVAL_MS = 2000;
const STORAGE_KEY = "hermes_office_access_key";

export default function VirtualOfficePage() {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(AGENTS[0].id);
  const [agentStates, setAgentStates] = useState<
    Record<string, AgentRuntimeState>
  >({});
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [files, setFiles] = useState<WorkspaceNode[]>([]);
  const [workspacePath, setWorkspacePath] = useState<string>(
    "/home/sanken/projects/workspace"
  );
  const [mockMode, setMockMode] = useState<boolean>(false);
  const [accessKey, setAccessKey] = useState<string>("");
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchOfficeState = useCallback(
    async (keyOverride?: string) => {
      const storedKey =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem(STORAGE_KEY) || ""
          : "";
      const effectiveKey = keyOverride ?? (accessKey || storedKey);
      try {
        const res = await fetch("/api/office", {
          cache: "no-store",
          headers: effectiveKey ? { "x-office-key": effectiveKey } : undefined,
        });

        if (res.status === 401) {
          setAuthRequired(true);
          if (keyOverride !== undefined) {
            setAuthError("Invalid access key");
          }
          return;
        }

        if (!res.ok) return;

        const data = (await res.json()) as OfficeStatusResponse;
        if (effectiveKey && effectiveKey !== accessKey) {
          setAccessKey(effectiveKey);
        }
        setAuthRequired(false);
        setAuthError(null);
        setAgentStates(data.agents);
        setLogs(data.logs);
        setFiles(data.files);
        setWorkspacePath(data.workspacePath);
        setMockMode(data.mockMode);
      } catch {
        // Ignore transient polling errors
      }
    },
    [accessKey]
  );

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void fetchOfficeState();
    }, 0);
    const timer = setInterval(() => {
      void fetchOfficeState();
    }, POLL_INTERVAL_MS);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, [fetchOfficeState]);

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    window.sessionStorage.setItem(STORAGE_KEY, trimmed);
    setAccessKey(trimmed);
    await fetchOfficeState(trimmed);
  }

  async function handleDispatch(agentId: string, prompt: string) {
    const res = await fetch("/api/office", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessKey ? { "x-office-key": accessKey } : {}),
      },
      body: JSON.stringify({ agentId, prompt }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to dispatch task");
    }
    await fetchOfficeState();
  }

  async function handleManualRefresh() {
    setRefreshing(true);
    await fetchOfficeState();
    setRefreshing(false);
  }

  const selectedAgent = AGENT_MAP.get(selectedAgentId) || AGENTS[0];
  const busyCount = AGENTS.filter(
    (a) => agentStates[a.id]?.status === "busy"
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              <h1 className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                Hermes Virtual Office HQ
              </h1>
              {mockMode && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                  MOCK MODE
                </span>
              )}
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              9-Agent Headquarters · {workspacePath}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs">
              <span className="text-emerald-400">
                {AGENTS.length - busyCount} Online
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-amber-300">{busyCount} Busy</span>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-slate-100"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <OfficeFloorPlan
            agentStates={agentStates}
            selectedAgentId={selectedAgentId}
            onSelectAgent={setSelectedAgentId}
          />
        </div>

        <div className="space-y-4 lg:col-span-5 xl:col-span-4">
          <TaskCommandPanel
            agent={selectedAgent}
            runtime={agentStates[selectedAgent.id] || { status: "online" }}
            onDispatch={handleDispatch}
          />
          <WorkspaceExplorer
            workspacePath={workspacePath}
            files={files}
            accessKey={accessKey}
          />
          <ActivityLog
            logs={logs}
            selectedAgentId={selectedAgent.id}
            selectedAgentName={selectedAgent.name}
          />
        </div>
      </main>

      {authRequired && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleUnlock}
            className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-cyan-400">
              <KeyRound className="h-5 w-5" />
              <h2 className="text-base font-semibold text-slate-100">
                Office Access Key Required
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Enter the server&apos;s{" "}
              <code className="font-mono text-slate-300">
                OFFICE_ACCESS_KEY
              </code>{" "}
              to control agents and inspect workspace files.
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Access key..."
              autoFocus
              className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            />
            {authError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
                <ShieldAlert className="h-3.5 w-3.5" />
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-cyan-500 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Unlock HQ
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
