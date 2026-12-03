import type { AgentConfig, DivisionConfig } from "@/types/office";

export const DIVISIONS: DivisionConfig[] = [
  {
    id: "executive",
    name: "Executive & Product Suite",
    roomLabel: "Room 1",
    description: "Command orchestration, PRD & feature strategy",
    accent: "cyan",
  },
  {
    id: "studio",
    name: "Research & Design Studio",
    roomLabel: "Room 2",
    description: "Technical intel, wireframes & design systems",
    accent: "violet",
  },
  {
    id: "engineering",
    name: "IT Engineering Floor",
    roomLabel: "Room 3",
    description: "Backend APIs, frontend UI & server infrastructure",
    accent: "emerald",
  },
  {
    id: "quality",
    name: "Quality & Audit Lab",
    roomLabel: "Room 4",
    description: "Security audits, testing & final architecture gate",
    accent: "amber",
  },
];

export const AGENTS: AgentConfig[] = [
  {
    id: "manager",
    name: "Manager",
    skill: "manager",
    role: "Orchestrator & Team Lead",
    desk: "Executive Command Desk",
    divisionId: "executive",
    accent: "cyan",
    behavior:
      "Receives high-level goals, breaks down tasks, and delegates to specialists via Hermes delegate_task.",
  },
  {
    id: "pm",
    name: "Product Manager",
    skill: "team-pm",
    role: "PRD, User Stories & Feature Specs",
    desk: "Strategy Whiteboard",
    divisionId: "executive",
    accent: "sky",
  },
  {
    id: "researcher",
    name: "Researcher",
    skill: "team-researcher",
    role: "Technical Research, Web Search & API Docs",
    desk: "Archive & Intel Terminal",
    divisionId: "studio",
    accent: "violet",
  },
  {
    id: "uiux",
    name: "UI/UX Designer",
    skill: "team-uiux",
    role: "Wireframes, User Flow & Design System",
    desk: "Design Studio Canvas",
    divisionId: "studio",
    accent: "fuchsia",
  },
  {
    id: "backend",
    name: "Backend Dev",
    skill: "team-backend",
    role: "REST/GraphQL APIs, Database Schema & Server Logic",
    desk: "Server Rack Pod A1",
    divisionId: "engineering",
    accent: "emerald",
  },
  {
    id: "frontend",
    name: "Frontend Dev",
    skill: "team-frontend",
    role: "Next.js, React, TypeScript & Tailwind UI",
    desk: "Client Dev Pod B2",
    divisionId: "engineering",
    accent: "teal",
  },
  {
    id: "devops",
    name: "DevOps & Infra",
    skill: "team-devops",
    role: "Docker, CI/CD, Nginx & Server Deployment",
    desk: "Ops Control Console C3",
    divisionId: "engineering",
    accent: "lime",
  },
  {
    id: "qa",
    name: "QA & Security",
    skill: "team-qa",
    role: "Unit/Integration Testing & Security Vulnerability Audit",
    desk: "Test Sandbox Lab",
    divisionId: "quality",
    accent: "amber",
  },
  {
    id: "reviewer",
    name: "Code Reviewer",
    skill: "team-reviewer",
    role: "Final Code Quality, Clean Code & Architecture Approval",
    desk: "Final Audit Gate",
    divisionId: "quality",
    accent: "orange",
  },
];

export const AGENT_MAP = new Map<string, AgentConfig>(
  AGENTS.map((agent) => [agent.id, agent])
);
