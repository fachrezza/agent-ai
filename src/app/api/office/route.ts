import type { NextRequest } from "next/server";
import { AGENT_MAP } from "@/lib/agents";
import {
  getOfficeConfig,
  getOfficeStore,
  isAuthorized,
  listWorkspaceTree,
  startAgentTask,
} from "@/lib/office-server";
import type { DispatchTaskRequest, OfficeStatusResponse } from "@/types/office";

export async function GET(request: NextRequest) {
  const config = getOfficeConfig();
  if (!isAuthorized(request)) {
    return Response.json(
      { error: "Unauthorized", authRequired: true },
      { status: 401 }
    );
  }

  const store = getOfficeStore();
  const files = await listWorkspaceTree(config.workspacePath);

  const payload: OfficeStatusResponse = {
    authRequired: Boolean(config.accessKey),
    mockMode: config.mockMode,
    workspacePath: config.workspacePath,
    hermesBin: config.hermesBin,
    agents: store.agents,
    logs: store.logs,
    files,
  };

  return Response.json(payload);
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return Response.json(
      { error: "Unauthorized", authRequired: true },
      { status: 401 }
    );
  }

  let body: Partial<DispatchTaskRequest>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const agentId = typeof body.agentId === "string" ? body.agentId.trim() : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

  if (!agentId || !AGENT_MAP.has(agentId)) {
    return Response.json({ error: "Unknown agentId" }, { status: 400 });
  }
  if (!prompt || prompt.length > 10000) {
    return Response.json(
      { error: "Prompt must be between 1 and 10,000 characters" },
      { status: 400 }
    );
  }

  const store = getOfficeStore();
  if (store.agents[agentId]?.status === "busy") {
    return Response.json(
      { error: "Agent is currently busy working on another task" },
      { status: 409 }
    );
  }

  const jobId = startAgentTask(agentId, prompt);
  const config = getOfficeConfig();

  return Response.json({
    ok: true,
    jobId,
    agentId,
    status: "busy",
    mock: config.mockMode,
  });
}
