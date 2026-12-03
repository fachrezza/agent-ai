export type AgentStatus = "online" | "busy" | "error";

export type DivisionId = "executive" | "studio" | "engineering" | "quality";

export interface AgentConfig {
  id: string;
  name: string;
  skill: string;
  role: string;
  desk: string;
  divisionId: DivisionId;
  accent: string;
  behavior?: string;
}

export interface DivisionConfig {
  id: DivisionId;
  name: string;
  roomLabel: string;
  description: string;
  accent: string;
}

export interface AgentRuntimeState {
  status: AgentStatus;
  currentTask?: string;
  startedAt?: string;
  lastUpdatedAt?: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  skill: string;
  type: "dispatch" | "stdout" | "stderr" | "system" | "done" | "error";
  message: string;
}

export interface WorkspaceNode {
  name: string;
  path: string;
  type: "file" | "directory";
  size?: number;
  modifiedAt?: string;
  children?: WorkspaceNode[];
}

export interface OfficeStatusResponse {
  authRequired: boolean;
  mockMode: boolean;
  workspacePath: string;
  hermesBin: string;
  agents: Record<string, AgentRuntimeState>;
  logs: ActivityLogEntry[];
  files: WorkspaceNode[];
}

export interface DispatchTaskRequest {
  agentId: string;
  prompt: string;
}

export interface DispatchTaskResponse {
  ok: boolean;
  jobId: string;
  agentId: string;
  status: AgentStatus;
  mock: boolean;
}

export interface WorkspaceFileResponse {
  path: string;
  name: string;
  size: number;
  content: string;
  truncated: boolean;
}
