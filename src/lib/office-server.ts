import { timingSafeEqual } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { AGENT_MAP, AGENTS } from "@/lib/agents";
import type {
  ActivityLogEntry,
  AgentRuntimeState,
  WorkspaceNode,
} from "@/types/office";

const MAX_LOGS = 200;
const IGNORED_DIRS = new Set([".git", "node_modules", ".next", ".turbo"]);

interface OfficeStore {
  agents: Record<string, AgentRuntimeState>;
  logs: ActivityLogEntry[];
}

const globalForOffice = globalThis as typeof globalThis & {
  __hermesOfficeStore?: OfficeStore;
};

function createInitialStore(): OfficeStore {
  const agents: Record<string, AgentRuntimeState> = {};
  for (const agent of AGENTS) {
    agents[agent.id] = { status: "online" };
  }
  return {
    agents,
    logs: [
      {
        id: "boot-1",
        timestamp: new Date().toISOString(),
        agentId: "manager",
        agentName: "Manager",
        skill: "manager",
        type: "system",
        message: "Hermes Virtual Office initialized. All 9 agents standing by.",
      },
    ],
  };
}

export function getOfficeStore(): OfficeStore {
  if (!globalForOffice.__hermesOfficeStore) {
    globalForOffice.__hermesOfficeStore = createInitialStore();
  }
  return globalForOffice.__hermesOfficeStore;
}

export function getOfficeConfig() {
  const rawHome = process.env.HERMES_HOME || "/home/sanken";
  const isDotHermes =
    rawHome.endsWith("/.hermes") || rawHome.endsWith("\\.hermes");
  const userHome = isDotHermes ? path.dirname(rawHome) : rawHome;
  const hermesDir = isDotHermes ? rawHome : path.join(rawHome, ".hermes");

  return {
    hermesBin: process.env.HERMES_BIN || "/home/sanken/.local/bin/hermes",
    userHome,
    hermesDir,
    workspacePath:
      process.env.HERMES_WORKSPACE || "/home/sanken/projects/workspace",
    mockMode: process.env.HERMES_MOCK === "true",
    accessKey: process.env.OFFICE_ACCESS_KEY || "",
  };
}

export function isAuthorized(request: Request): boolean {
  const { accessKey } = getOfficeConfig();
  if (!accessKey) return true;

  const provided = request.headers.get("x-office-key") || "";
  const expectedBuf = Buffer.from(accessKey);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}

export function appendLog(
  entry: Omit<ActivityLogEntry, "id" | "timestamp">
): void {
  const store = getOfficeStore();
  store.logs.push({
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  });
  if (store.logs.length > MAX_LOGS) {
    store.logs.splice(0, store.logs.length - MAX_LOGS);
  }
}

export async function listWorkspaceTree(
  rootDir: string,
  relDir = "",
  depth = 0
): Promise<WorkspaceNode[]> {
  if (depth > 4) return [];
  const targetDir = relDir ? path.join(rootDir, relDir) : rootDir;

  let entries;
  try {
    entries = await fs.readdir(targetDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const sorted = [...entries].sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  const nodes: WorkspaceNode[] = [];
  for (const entry of sorted) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
    const fullPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      const children = await listWorkspaceTree(rootDir, relPath, depth + 1);
      nodes.push({
        name: entry.name,
        path: relPath,
        type: "directory",
        children,
      });
    } else if (entry.isFile()) {
      try {
        const stat = await fs.stat(fullPath);
        nodes.push({
          name: entry.name,
          path: relPath,
          type: "file",
          size: stat.size,
          modifiedAt: stat.mtime.toISOString(),
        });
      } catch {
        nodes.push({
          name: entry.name,
          path: relPath,
          type: "file",
        });
      }
    }
  }
  return nodes;
}

export function resolveSafeWorkspacePath(
  workspaceRoot: string,
  relativePath: string
): string | null {
  const normalizedRoot = path.resolve(workspaceRoot);
  const resolvedTarget = path.resolve(normalizedRoot, relativePath);
  if (
    resolvedTarget !== normalizedRoot &&
    !resolvedTarget.startsWith(normalizedRoot + path.sep)
  ) {
    return null;
  }
  return resolvedTarget;
}

export function startAgentTask(agentId: string, prompt: string): string {
  const agent = AGENT_MAP.get(agentId);
  if (!agent) {
    throw new Error(`Unknown agent: ${agentId}`);
  }

  const store = getOfficeStore();
  const config = getOfficeConfig();
  const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  store.agents[agentId] = {
    status: "busy",
    currentTask: prompt,
    startedAt: now,
    lastUpdatedAt: now,
  };

  appendLog({
    agentId: agent.id,
    agentName: agent.name,
    skill: agent.skill,
    type: "dispatch",
    message: `Assigned task (${jobId}): ${prompt}`,
  });

  if (config.mockMode) {
    runMockTask(agent.id, agent.name, agent.skill, prompt, jobId);
    return jobId;
  }

  const skillDir = path.join(config.hermesDir, "skills", agent.skill);
  const hasSkill = existsSync(skillDir);
  const effectivePrompt = hasSkill
    ? prompt
    : `[Role: ${agent.name} — ${agent.role}${agent.behavior ? `. ${agent.behavior}` : ""}]\n\n${prompt}`;

  const args = [
    "chat",
    ...(hasSkill ? ["-s", agent.skill] : []),
    "-q",
    effectivePrompt,
    "--oneshot",
    "-Q",
    "--in",
    config.workspacePath,
  ];
  const child = execFile(
    /*turbopackIgnore: true*/ config.hermesBin,
    args,
    {
      cwd: config.workspacePath,
      env: {
        ...process.env,
        HOME: config.userHome,
        HERMES_HOME: config.hermesDir,
      },
      maxBuffer: 1024 * 1024 * 4,
    },
    (error) => {
      const finishedAt = new Date().toISOString();
      if (error) {
        const errCode = (error as NodeJS.ErrnoException).code;
        const hint =
          errCode === "ENOENT"
            ? ` (binary or workspace not found: ${config.hermesBin} in ${config.workspacePath}; set HERMES_MOCK=true for local preview)`
            : "";
        store.agents[agent.id] = {
          status: "error",
          currentTask: prompt,
          startedAt: now,
          lastUpdatedAt: finishedAt,
        };
        appendLog({
          agentId: agent.id,
          agentName: agent.name,
          skill: agent.skill,
          type: "error",
          message: `${error.message}${hint}`,
        });
        return;
      }

      store.agents[agent.id] = {
        status: "online",
        lastUpdatedAt: finishedAt,
      };
      appendLog({
        agentId: agent.id,
        agentName: agent.name,
        skill: agent.skill,
        type: "done",
        message: `Completed task (${jobId}).`,
      });
    }
  );

  child.stdout?.on("data", (chunk: Buffer | string) => {
    const text = chunk.toString().trim();
    if (!text) return;
    appendLog({
      agentId: agent.id,
      agentName: agent.name,
      skill: agent.skill,
      type: "stdout",
      message: text,
    });
  });

  child.stderr?.on("data", (chunk: Buffer | string) => {
    const text = chunk.toString().trim();
    if (!text) return;
    appendLog({
      agentId: agent.id,
      agentName: agent.name,
      skill: agent.skill,
      type: "stderr",
      message: text,
    });
  });

  return jobId;
}

function runMockTask(
  agentId: string,
  agentName: string,
  skill: string,
  prompt: string,
  jobId: string
): void {
  const store = getOfficeStore();

  setTimeout(() => {
    appendLog({
      agentId,
      agentName,
      skill,
      type: "stdout",
      message: `[MOCK] Running: hermes chat --skill ${skill} -p "${prompt.slice(0, 80)}"`,
    });
  }, 600);

  setTimeout(() => {
    appendLog({
      agentId,
      agentName,
      skill,
      type: "stdout",
      message:
        agentId === "manager"
          ? `[MOCK] Breaking down request and invoking delegate_task to specialist agents...`
          : `[MOCK] ${agentName} processed deliverables in workspace.`,
    });
  }, 1500);

  setTimeout(() => {
    store.agents[agentId] = {
      status: "online",
      lastUpdatedAt: new Date().toISOString(),
    };
    appendLog({
      agentId,
      agentName,
      skill,
      type: "done",
      message: `[MOCK] Completed task (${jobId}).`,
    });
  }, 2400);
}
