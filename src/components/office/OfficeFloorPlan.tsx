"use client";

import { useEffect, useRef } from "react";
import { AGENTS } from "@/lib/agents";
import type { AgentRuntimeState } from "@/types/office";

interface OfficeFloorPlanProps {
  agentStates: Record<string, AgentRuntimeState>;
  selectedAgentId: string;
  onSelectAgent: (agentId: string) => void;
}

const WORLD_W = 1040;
const WORLD_H = 700;

interface NavNode {
  x: number;
  y: number;
  zone: string;
  dir?: "up" | "down" | "left" | "right";
  sit?: boolean;
}

const NODES: Record<string, NavNode> = {
  // Central Corridor (y = 335)
  corr_w: { x: 110, y: 335, zone: "West Corridor" },
  door_r1_out: { x: 250, y: 335, zone: "Corridor" },
  door_pnt_out: { x: 520, y: 335, zone: "Center Hub" },
  door_r2_out: { x: 785, y: 335, zone: "Corridor" },
  corr_e: { x: 935, y: 335, zone: "East Corridor" },

  // R.01 Executive & Product Suite (24..374, 24..256)
  door_r1_in: { x: 250, y: 222, zone: "R.01 Executive Suite" },
  r1_mid: { x: 205, y: 196, zone: "R.01 Executive Suite" },
  mgr_desk: { x: 112, y: 136, zone: "Manager Desk", dir: "down", sit: true },
  pm_desk: { x: 282, y: 136, zone: "PM Desk", dir: "down", sit: true },
  r1_board: { x: 200, y: 102, zone: "Strategy Board", dir: "up" },
  r1_shelf: { x: 58, y: 118, zone: "HQ Bookshelf", dir: "up" },

  // Pantry & Coffee Bar (374..666, 24..256)
  door_pnt_in: { x: 520, y: 224, zone: "Coffee Pantry" },
  pnt_hub: { x: 520, y: 152, zone: "Coffee Pantry" },
  coffee_spot: { x: 440, y: 114, zone: "Espresso Bar", dir: "up" },
  snack_spot: { x: 520, y: 114, zone: "Snack Counter", dir: "up" },
  water_spot: { x: 608, y: 118, zone: "Water Dispenser", dir: "up" },
  bar_left: { x: 468, y: 190, zone: "Pantry Table", dir: "right" },
  bar_right: { x: 572, y: 190, zone: "Pantry Table", dir: "left" },

  // R.02 Research & Design Studio (666..1016, 24..256)
  door_r2_in: { x: 785, y: 222, zone: "R.02 Studio" },
  r2_mid: { x: 830, y: 196, zone: "R.02 Studio" },
  res_desk: { x: 750, y: 136, zone: "Researcher Desk", dir: "down", sit: true },
  uiux_desk: { x: 920, y: 136, zone: "UI/UX Desk", dir: "down", sit: true },
  r2_easel: { x: 835, y: 104, zone: "Design Easel", dir: "up" },

  // R.03 IT Engineering Floor (24..446, 414..676)
  door_r3_out: { x: 235, y: 335, zone: "Corridor" },
  door_r3_in: { x: 235, y: 472, zone: "R.03 Engineering" },
  r3_mid: { x: 235, y: 506, zone: "R.03 Engineering" },
  backend_desk: { x: 100, y: 552, zone: "Backend Pod A1", dir: "down", sit: true },
  frontend_desk: { x: 235, y: 552, zone: "Frontend Pod B2", dir: "down", sit: true },
  devops_desk: { x: 370, y: 552, zone: "DevOps Console C3", dir: "down", sit: true },
  r3_server: { x: 72, y: 492, zone: "Server Rack", dir: "up" },

  // Lounge Area (446..666, 414..676)
  door_lng_in: { x: 556, y: 468, zone: "Lounge" },
  sofa_left: { x: 526, y: 512, zone: "Lounge Sofa", dir: "down", sit: true },
  sofa_right: { x: 586, y: 512, zone: "Lounge Sofa", dir: "down", sit: true },
  armchair: { x: 484, y: 576, zone: "Lounge Chair", dir: "right", sit: true },
  lng_plant: { x: 626, y: 584, zone: "Lounge Corner", dir: "left" },

  // R.04 Quality & Audit Lab (666..1016, 414..676)
  door_r4_in: { x: 785, y: 472, zone: "R.04 Quality Lab" },
  r4_mid: { x: 835, y: 504, zone: "R.04 Quality Lab" },
  qa_desk: { x: 750, y: 552, zone: "QA Sandbox Lab", dir: "down", sit: true },
  reviewer_desk: { x: 920, y: 552, zone: "Audit Gate", dir: "down", sit: true },
  r4_board: { x: 835, y: 492, zone: "Audit Board", dir: "up" },
};

const EDGES: [string, string][] = [
  ["corr_w", "door_r3_out"],
  ["door_r3_out", "door_r1_out"],
  ["door_r1_out", "door_pnt_out"],
  ["door_pnt_out", "door_r2_out"],
  ["door_r2_out", "corr_e"],

  // R.01
  ["door_r1_out", "door_r1_in"],
  ["door_r1_in", "r1_mid"],
  ["r1_mid", "mgr_desk"],
  ["r1_mid", "pm_desk"],
  ["r1_mid", "r1_board"],
  ["r1_mid", "r1_shelf"],

  // Pantry
  ["door_pnt_out", "door_pnt_in"],
  ["door_pnt_in", "pnt_hub"],
  ["door_pnt_in", "bar_left"],
  ["door_pnt_in", "bar_right"],
  ["pnt_hub", "coffee_spot"],
  ["pnt_hub", "snack_spot"],
  ["pnt_hub", "water_spot"],
  ["pnt_hub", "bar_left"],
  ["pnt_hub", "bar_right"],

  // R.02
  ["door_r2_out", "door_r2_in"],
  ["door_r2_in", "r2_mid"],
  ["r2_mid", "res_desk"],
  ["r2_mid", "uiux_desk"],
  ["r2_mid", "r2_easel"],

  // R.03
  ["door_r3_out", "door_r3_in"],
  ["door_r3_in", "r3_mid"],
  ["r3_mid", "backend_desk"],
  ["r3_mid", "frontend_desk"],
  ["r3_mid", "devops_desk"],
  ["r3_mid", "r3_server"],

  // Lounge
  ["door_pnt_out", "door_lng_in"],
  ["door_lng_in", "sofa_left"],
  ["door_lng_in", "sofa_right"],
  ["door_lng_in", "armchair"],
  ["door_lng_in", "lng_plant"],
  ["sofa_left", "armchair"],
  ["sofa_right", "lng_plant"],

  // R.04
  ["door_r2_out", "door_r4_in"],
  ["door_r4_in", "r4_mid"],
  ["r4_mid", "qa_desk"],
  ["r4_mid", "reviewer_desk"],
  ["r4_mid", "r4_board"],
];

const ADJ: Record<string, string[]> = {};
for (const k of Object.keys(NODES)) ADJ[k] = [];
for (const [a, b] of EDGES) {
  ADJ[a].push(b);
  ADJ[b].push(a);
}

function findPath(startKey: string, goalKey: string): string[] {
  if (startKey === goalKey) return [];
  const queue: string[][] = [[startKey]];
  const visited = new Set([startKey]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    for (const next of ADJ[last] || []) {
      if (next === goalKey) return path.slice(1).concat(next);
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(path.concat(next));
      }
    }
  }
  return [goalKey];
}

function nearestNode(x: number, y: number): string {
  let best = "door_pnt_out";
  let bestD = Infinity;
  for (const [k, n] of Object.entries(NODES)) {
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best;
}

const HOME_DESK: Record<string, string> = {
  manager: "mgr_desk",
  pm: "pm_desk",
  researcher: "res_desk",
  uiux: "uiux_desk",
  backend: "backend_desk",
  frontend: "frontend_desk",
  devops: "devops_desk",
  qa: "qa_desk",
  reviewer: "reviewer_desk",
};

interface Palette {
  skin: string;
  hair: string;
  coat: string;
  shirt: string;
  pants: string;
  accent: string;
  accessory?: "tie" | "glasses" | "beret" | "headset" | "cap";
}

const PALETTES: Record<string, Palette> = {
  manager: {
    skin: "#f6cbb0",
    hair: "#27201c",
    coat: "#b91c1c",
    shirt: "#f8fafc",
    pants: "#1e293b",
    accent: "#ef4444",
    accessory: "tie",
  },
  pm: {
    skin: "#eec3a3",
    hair: "#78350f",
    coat: "#0284c7",
    shirt: "#e0f2fe",
    pants: "#334155",
    accent: "#38bdf8",
    accessory: "glasses",
  },
  researcher: {
    skin: "#f5cba7",
    hair: "#4c1d95",
    coat: "#7c3aed",
    shirt: "#ede9fe",
    pants: "#1e1b4b",
    accent: "#8b5cf6",
    accessory: "glasses",
  },
  uiux: {
    skin: "#f3d1dc",
    hair: "#be185d",
    coat: "#c026d3",
    shirt: "#fae8ff",
    pants: "#312e81",
    accent: "#e879f9",
    accessory: "beret",
  },
  backend: {
    skin: "#d99b6c",
    hair: "#0f172a",
    coat: "#059669",
    shirt: "#d1fae5",
    pants: "#0f172a",
    accent: "#10b981",
    accessory: "headset",
  },
  frontend: {
    skin: "#f1c27d",
    hair: "#b45309",
    coat: "#0d9488",
    shirt: "#ccfbf1",
    pants: "#1e293b",
    accent: "#14b8a6",
    accessory: "headset",
  },
  devops: {
    skin: "#c68642",
    hair: "#334155",
    coat: "#4d7c0f",
    shirt: "#ecfccb",
    pants: "#1e293b",
    accent: "#84cc16",
    accessory: "cap",
  },
  qa: {
    skin: "#f3c6a5",
    hair: "#991b1b",
    coat: "#d97706",
    shirt: "#fef3c7",
    pants: "#27272a",
    accent: "#f59e0b",
    accessory: "glasses",
  },
  reviewer: {
    skin: "#e5b887",
    hair: "#475569",
    coat: "#ea580c",
    shirt: "#ffedd5",
    pants: "#18181b",
    accent: "#f97316",
    accessory: "glasses",
  },
};

const IDLE_ROUTINES = [
  { target: "coffee_spot", dur: 4.5, text: "☕ Brewing coffee...", giveCoffee: true },
  { target: "water_spot", dur: 3.5, text: "💧 Grabbing water..." },
  { target: "snack_spot", dur: 3.8, text: "🍩 Donut break~" },
  { target: "sofa_left", dur: 6.2, text: "🛋️ Chilling on sofa" },
  { target: "sofa_right", dur: 6.2, text: "🛋️ Taking a breather" },
  { target: "armchair", dur: 5.5, text: "📱 Checking tech news" },
  { target: "bar_left", dur: 4.8, text: "☕ Coffee chat" },
  { target: "bar_right", dur: 4.8, text: "☕ Pantry break" },
  { target: "lng_plant", dur: 3.8, text: "🌿 Nice office plant" },
  { target: "corr_w", dur: 3.4, text: "🙆 Stretching..." },
  { target: "corr_e", dur: 3.4, text: "🚶 Walking around" },
];

interface SimAgent {
  id: string;
  name: string;
  homeDesk: string;
  x: number;
  y: number;
  currentNode: string;
  targetNode: string;
  path: string[];
  dir: "up" | "down" | "left" | "right";
  status: "idle" | "working" | "error";
  sitting: boolean;
  hasCoffee: boolean;
  coffeeTimer: number;
  brewing: boolean;
  bubble: string;
  bubbleTimer: number;
  waitTimer: number;
  walkPhase: number;
  pendingBubble: string;
  pendingDur: number;
  pendingCoffee: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

const INITIAL_SPAWN = [
  "mgr_desk",
  "coffee_spot",
  "sofa_left",
  "bar_left",
  "backend_desk",
  "snack_spot",
  "armchair",
  "qa_desk",
  "sofa_right",
];

function createSimAgents(): Record<string, SimAgent> {
  const map: Record<string, SimAgent> = {};
  AGENTS.forEach((agent, idx) => {
    const startNode = INITIAL_SPAWN[idx % INITIAL_SPAWN.length];
    const node = NODES[startNode];
    map[agent.id] = {
      id: agent.id,
      name: agent.name,
      homeDesk: HOME_DESK[agent.id] || "mgr_desk",
      x: node.x,
      y: node.y,
      currentNode: startNode,
      targetNode: startNode,
      path: [],
      dir: node.dir || "down",
      status: "idle",
      sitting: Boolean(node.sit),
      hasCoffee: idx % 3 === 1,
      coffeeTimer: idx % 3 === 1 ? 18 : 0,
      brewing: false,
      bubble: idx === 0 ? "Ready for orders!" : "",
      bubbleTimer: idx === 0 ? 4 : 0,
      waitTimer: 1 + idx * 0.6,
      walkPhase: idx * 0.9,
      pendingBubble: "",
      pendingDur: 4.5,
      pendingCoffee: false,
    };
  });
  return map;
}

export function OfficeFloorPlan({
  agentStates,
  selectedAgentId,
  onSelectAgent,
}: OfficeFloorPlanProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const statesRef = useRef(agentStates);
  const selectedRef = useRef(selectedAgentId);
  const onSelectRef = useRef(onSelectAgent);
  const simRef = useRef<Record<string, SimAgent> | null>(null);
  const viewRef = useRef({ scale: 1, dpr: 1 });

  useEffect(() => {
    statesRef.current = agentStates;
  }, [agentStates]);

  useEffect(() => {
    selectedRef.current = selectedAgentId;
  }, [selectedAgentId]);

  useEffect(() => {
    onSelectRef.current = onSelectAgent;
  }, [onSelectAgent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!simRef.current) {
      simRef.current = createSimAgents();
    }
    const simAgents = simRef.current;
    const simList = Object.values(simAgents);
    const particles: Particle[] = [];
    let steamAcc = 0;

    function resizeCanvas() {
      if (!canvas || !stage) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      const availW = Math.max(320, rect.width - 4);
      const availH = Math.max(240, rect.height - 4);
      const scale = Math.min(availW / WORLD_W, availH / WORLD_H);
      viewRef.current = { scale, dpr };
      const cssW = Math.floor(WORLD_W * scale);
      const cssH = Math.floor(WORLD_H * scale);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function sendAgentTo(
      a: SimAgent,
      goalKey: string,
      nextBubble: string,
      dur: number
    ) {
      const start = nearestNode(a.x, a.y);
      a.currentNode = start;
      a.targetNode = goalKey;
      a.path = findPath(start, goalKey);
      a.sitting = false;
      a.brewing = false;
      a.pendingBubble = nextBubble;
      a.pendingDur = dur;
    }

    function isSpotTaken(nodeKey: string, ignoreId: string): boolean {
      return simList.some(
        (other) =>
          other.id !== ignoreId &&
          (other.targetNode === nodeKey ||
            (other.path.length === 0 && other.currentNode === nodeKey))
      );
    }

    function pickIdle(a: SimAgent) {
      const candidates = IDLE_ROUTINES.filter(
        (r) => !isSpotTaken(r.target, a.id)
      );
      const choice =
        candidates.length > 0
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : { target: a.homeDesk, dur: 4.5, text: "📋 At desk", giveCoffee: false };
      a.pendingCoffee = Boolean(choice.giveCoffee);
      sendAgentTo(a, choice.target, choice.text, choice.dur + Math.random() * 2);
    }

    function roundRect(
      x: number,
      y: number,
      w: number,
      h: number,
      r: number | number[]
    ) {
      ctx!.beginPath();
      ctx!.roundRect(x, y, w, h, r);
    }

    function drawRoomSign(
      x: number,
      y: number,
      label: string,
      bg: string,
      fg: string
    ) {
      ctx!.font = 'bold 10.5px "Segoe UI", sans-serif';
      const w = ctx!.measureText(label).width + 14;
      ctx!.fillStyle = bg;
      roundRect(x, y, w, 19, 5);
      ctx!.fill();
      ctx!.strokeStyle = "rgba(0,0,0,0.35)";
      ctx!.lineWidth = 1.2;
      roundRect(x, y, w, 19, 5);
      ctx!.stroke();
      ctx!.fillStyle = fg;
      ctx!.textAlign = "left";
      ctx!.textBaseline = "middle";
      ctx!.fillText(label, x + 7, y + 10);
    }

    function drawDoormat(
      x: number,
      y: number,
      w: number,
      h: number,
      color: string
    ) {
      ctx!.fillStyle = color;
      roundRect(x, y, w, h, 3);
      ctx!.fill();
      ctx!.strokeStyle = "rgba(255,255,255,0.22)";
      ctx!.lineWidth = 1;
      roundRect(x + 2, y + 2, w - 4, h - 4, 2);
      ctx!.stroke();
    }

    function drawPottedPlant(cx: number, cy: number, scale = 1) {
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.scale(scale, scale);
      ctx!.fillStyle = "rgba(0,0,0,0.22)";
      ctx!.beginPath();
      ctx!.ellipse(0, 8, 13, 5, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#c2410c";
      ctx!.beginPath();
      ctx!.moveTo(-10, -4);
      ctx!.lineTo(10, -4);
      ctx!.lineTo(7, 8);
      ctx!.lineTo(-7, 8);
      ctx!.closePath();
      ctx!.fill();
      ctx!.fillStyle = "#9a3412";
      roundRect(-11, -7, 22, 4, 2);
      ctx!.fill();
      const leaves: [number, number, number][] = [
        [-9, -14, -0.5],
        [9, -14, 0.5],
        [0, -18, 0],
        [-6, -21, -0.25],
        [6, -21, 0.25],
      ];
      ctx!.fillStyle = "#16a34a";
      for (const [lx, ly, rot] of leaves) {
        ctx!.save();
        ctx!.translate(lx, ly);
        ctx!.rotate(rot);
        ctx!.beginPath();
        ctx!.ellipse(0, 0, 5.5, 9, 0, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.restore();
      }
      ctx!.restore();
    }

    function drawTinyMug(x: number, y: number) {
      ctx!.fillStyle = "#ffffff";
      roundRect(x - 4, y - 5, 8, 8, 2);
      ctx!.fill();
      ctx!.fillStyle = "#6f4e37";
      ctx!.fillRect(x - 3, y - 4, 6, 2.5);
      ctx!.strokeStyle = "#ffffff";
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.arc(x + 4, y - 1, 2.5, -1.2, 1.2);
      ctx!.stroke();
    }

    function drawFloorAndWalls(now: number) {
      ctx!.fillStyle = "#090b12";
      roundRect(18, 22, 1004, 660, 16);
      ctx!.fill();

      // R.01 Executive & Product Suite (24..374, 24..256)
      ctx!.fillStyle = "#e7cda5";
      ctx!.fillRect(24, 24, 350, 232);
      ctx!.strokeStyle = "rgba(138, 88, 36, 0.16)";
      ctx!.lineWidth = 1;
      for (let y = 68; y < 256; y += 18) {
        ctx!.beginPath();
        ctx!.moveTo(24, y);
        ctx!.lineTo(374, y);
        ctx!.stroke();
      }
      ctx!.fillStyle = "#9f2d2d";
      roundRect(58, 114, 282, 82, 8);
      ctx!.fill();
      ctx!.strokeStyle = "#e9c46a";
      ctx!.lineWidth = 2;
      roundRect(64, 120, 270, 70, 5);
      ctx!.stroke();

      // Pantry & Coffee Bar (374..666, 24..256)
      for (let py = 24; py < 256; py += 24) {
        for (let px = 374; px < 666; px += 24) {
          const odd = (((px / 24 + py / 24) | 0) % 2) === 0;
          ctx!.fillStyle = odd ? "#f2ede2" : "#e2dbce";
          ctx!.fillRect(px, py, Math.min(24, 666 - px), Math.min(24, 256 - py));
        }
      }

      // R.02 Research & Design Studio (666..1016, 24..256)
      ctx!.fillStyle = "#dad2ec";
      ctx!.fillRect(666, 24, 350, 232);
      ctx!.strokeStyle = "rgba(91, 33, 182, 0.12)";
      for (let gx = 666; gx <= 1016; gx += 32) {
        ctx!.beginPath();
        ctx!.moveTo(gx, 64);
        ctx!.lineTo(gx, 256);
        ctx!.stroke();
      }
      for (let gy = 64; gy <= 256; gy += 32) {
        ctx!.beginPath();
        ctx!.moveTo(666, gy);
        ctx!.lineTo(1016, gy);
        ctx!.stroke();
      }
      ctx!.fillStyle = "#4c1d95";
      roundRect(694, 114, 290, 82, 8);
      ctx!.fill();
      ctx!.strokeStyle = "#c4b5fd";
      ctx!.lineWidth = 1.5;
      roundRect(700, 120, 278, 70, 5);
      ctx!.stroke();

      // Central Corridor (24..1016, 256..414)
      ctx!.fillStyle = "#292e40";
      ctx!.fillRect(24, 256, 992, 158);
      ctx!.fillStyle = "#38405a";
      roundRect(56, 308, 928, 54, 10);
      ctx!.fill();
      ctx!.strokeStyle = "#d97706";
      ctx!.lineWidth = 1.5;
      roundRect(60, 312, 920, 46, 8);
      ctx!.stroke();

      // R.03 IT Engineering Floor (24..446, 414..676)
      ctx!.fillStyle = "#1b2130";
      ctx!.fillRect(24, 414, 422, 262);
      ctx!.strokeStyle = "rgba(56, 189, 248, 0.09)";
      for (let gx = 24; gx <= 446; gx += 28) {
        ctx!.beginPath();
        ctx!.moveTo(gx, 452);
        ctx!.lineTo(gx, 676);
        ctx!.stroke();
      }
      for (let gy = 452; gy <= 676; gy += 28) {
        ctx!.beginPath();
        ctx!.moveTo(24, gy);
        ctx!.lineTo(446, gy);
        ctx!.stroke();
      }
      ctx!.fillStyle = "#0f293a";
      roundRect(46, 526, 382, 86, 8);
      ctx!.fill();
      ctx!.strokeStyle = "#38bdf8";
      ctx!.lineWidth = 1.5;
      roundRect(52, 532, 370, 74, 5);
      ctx!.stroke();

      // Lounge Area (446..666, 414..676)
      ctx!.fillStyle = "#cfa97e";
      ctx!.fillRect(446, 414, 220, 262);
      ctx!.strokeStyle = "rgba(92, 54, 22, 0.14)";
      for (let y = 428; y < 676; y += 18) {
        ctx!.beginPath();
        ctx!.moveTo(446, y);
        ctx!.lineTo(666, y);
        ctx!.stroke();
      }
      ctx!.fillStyle = "#9a3412";
      roundRect(462, 486, 188, 134, 14);
      ctx!.fill();
      ctx!.fillStyle = "#f5ebe0";
      roundRect(472, 496, 168, 114, 10);
      ctx!.fill();
      ctx!.fillStyle = "#c2410c";
      roundRect(482, 506, 148, 94, 7);
      ctx!.fill();

      // R.04 Quality & Audit Lab (666..1016, 414..676)
      ctx!.fillStyle = "#cbe4e7";
      ctx!.fillRect(666, 414, 350, 262);
      ctx!.strokeStyle = "rgba(15, 118, 110, 0.12)";
      for (let y = 456; y < 676; y += 20) {
        ctx!.beginPath();
        ctx!.moveTo(666, y);
        ctx!.lineTo(1016, y);
        ctx!.stroke();
      }
      ctx!.fillStyle = "#115e59";
      roundRect(694, 526, 290, 86, 8);
      ctx!.fill();
      ctx!.strokeStyle = "#99f6e4";
      ctx!.lineWidth = 1.5;
      roundRect(700, 532, 278, 74, 5);
      ctx!.stroke();

      // North 2.5D Wall Faces (y = 24..66)
      ctx!.fillStyle = "#7c4a21";
      ctx!.fillRect(24, 24, 350, 42);
      ctx!.fillStyle = "#7dd3fc";
      roundRect(142, 31, 86, 27, 4);
      ctx!.fill();
      ctx!.strokeStyle = "#3e2723";
      ctx!.lineWidth = 2.5;
      roundRect(142, 31, 86, 27, 4);
      ctx!.stroke();
      ctx!.fillStyle = "#f8fafc";
      roundRect(248, 31, 82, 27, 3);
      ctx!.fill();
      ctx!.strokeStyle = "#475569";
      ctx!.lineWidth = 2;
      roundRect(248, 31, 82, 27, 3);
      ctx!.stroke();

      ctx!.fillStyle = "#57534e";
      ctx!.fillRect(374, 24, 292, 42);
      ctx!.fillStyle = "#a8a29e";
      ctx!.fillRect(408, 42, 134, 4);
      ctx!.fillStyle = "#fb923c";
      ctx!.fillRect(420, 34, 8, 8);
      ctx!.fillStyle = "#38bdf8";
      ctx!.fillRect(436, 34, 8, 8);
      ctx!.fillStyle = "#a3e635";
      ctx!.fillRect(452, 34, 8, 8);

      ctx!.fillStyle = "#4c1d95";
      ctx!.fillRect(666, 24, 350, 42);
      ctx!.fillStyle = "#0f172a";
      roundRect(804, 30, 98, 28, 4);
      ctx!.fill();
      ctx!.strokeStyle = "#a78bfa";
      ctx!.lineWidth = 2;
      roundRect(804, 30, 98, 28, 4);
      ctx!.stroke();
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.004);
      ctx!.strokeStyle = `rgba(192, 132, 252, ${0.45 + pulse * 0.45})`;
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.moveTo(812, 48);
      ctx!.lineTo(830, 38);
      ctx!.lineTo(850, 49);
      ctx!.lineTo(872, 36);
      ctx!.lineTo(892, 44);
      ctx!.stroke();

      // Outer Walls & Dividers
      ctx!.fillStyle = "#1b1f2e";
      ctx!.fillRect(16, 16, 1008, 11);
      ctx!.fillRect(16, 16, 10, 668);
      ctx!.fillRect(1014, 16, 10, 668);
      ctx!.fillRect(16, 674, 1008, 10);

      ctx!.fillStyle = "#222739";
      ctx!.fillRect(370, 24, 8, 232);
      ctx!.fillRect(662, 24, 8, 232);
      ctx!.fillRect(442, 414, 8, 262);
      ctx!.fillRect(662, 414, 8, 262);

      drawRoomSign(34, 32, "R.01 · EXECUTIVE & PM", "#fef3c7", "#451a03");
      drawRoomSign(558, 32, "☕ PANTRY", "#fffbeb", "#292524");
      drawRoomSign(678, 32, "R.02 · STUDIO", "#ede9fe", "#2e1065");

      drawDoormat(224, 258, 52, 14, "#78350f");
      drawDoormat(494, 258, 52, 14, "#57534e");
      drawDoormat(759, 258, 52, 14, "#4c1d95");
      drawDoormat(209, 398, 52, 14, "#1e3a8a");
      drawDoormat(530, 398, 52, 14, "#9a3412");
      drawDoormat(759, 398, 52, 14, "#115e59");

      drawPottedPlant(46, 335, 1.05);
      drawPottedPlant(992, 335, 1.05);
    }

    function drawPartitionWall(
      x1: number,
      x2: number,
      baseY: number,
      isBottom: boolean,
      signText?: string,
      signBg?: string,
      signFg?: string
    ) {
      if (!isBottom) {
        const wallTop = baseY - 22;
        ctx!.fillStyle = "#262b3d";
        ctx!.fillRect(x1, baseY - 9, x2 - x1, 11);
        ctx!.fillStyle = "rgba(186, 230, 253, 0.34)";
        ctx!.fillRect(x1, wallTop + 4, x2 - x1, 9);
        ctx!.fillStyle = "#1b1f2e";
        ctx!.fillRect(x1, wallTop, x2 - x1, 5);
        ctx!.fillStyle = "#161a27";
        ctx!.fillRect(x1, wallTop, 5, 24);
        ctx!.fillRect(x2 - 5, wallTop, 5, 24);
      } else {
        const topY = baseY - 38;
        ctx!.fillStyle = signBg === "#ccfbf1" ? "#0f766e" : "#1e293b";
        ctx!.fillRect(x1, topY + 8, x2 - x1, 30);
        ctx!.fillStyle = "#1b1f2e";
        ctx!.fillRect(x1, topY, x2 - x1, 9);
        ctx!.fillStyle = "#111522";
        ctx!.fillRect(x1, topY, 5, 38);
        ctx!.fillRect(x2 - 5, topY, 5, 38);
        if (signText && signBg && signFg) {
          drawRoomSign(x1 + 12, topY + 14, signText, signBg, signFg);
        }
      }
    }

    function drawOfficeChair(cx: number, cy: number, color: string) {
      ctx!.fillStyle = "rgba(0,0,0,0.22)";
      ctx!.beginPath();
      ctx!.ellipse(cx, cy + 12, 15, 6, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#1e293b";
      roundRect(cx - 14, cy - 22, 28, 26, 7);
      ctx!.fill();
      ctx!.fillStyle = color;
      roundRect(cx - 11, cy - 19, 22, 20, 5);
      ctx!.fill();
      ctx!.fillStyle = color;
      roundRect(cx - 14, cy + 1, 28, 9, 4);
      ctx!.fill();
    }

    function drawAgentDesk(
      cx: number,
      cy: number,
      agentId: string,
      isWorking: boolean,
      isSelected: boolean,
      hasCoffee: boolean,
      now: number
    ) {
      const w = 96;
      const x = cx - w / 2;
      const y = cy - 10;
      const accent = PALETTES[agentId]?.accent || "#38bdf8";

      ctx!.fillStyle = "rgba(0,0,0,0.24)";
      roundRect(x + 2, y + 16, w, 20, 6);
      ctx!.fill();

      ctx!.fillStyle = "#1e293b";
      roundRect(x, y + 14, w, 18, [0, 0, 6, 6]);
      ctx!.fill();
      ctx!.fillStyle = isSelected ? "#22d3ee" : accent;
      ctx!.fillRect(x + 8, y + 21, w - 16, 2.5);

      ctx!.fillStyle = "#475569";
      roundRect(x - 2, y - 4, w + 4, 20, 5);
      ctx!.fill();
      ctx!.strokeStyle = isSelected ? "#22d3ee" : "rgba(0,0,0,0.35)";
      ctx!.lineWidth = isSelected ? 2 : 1.5;
      roundRect(x - 2, y - 4, w + 4, 20, 5);
      ctx!.stroke();

      // Keyboard
      ctx!.fillStyle = "#0f172a";
      roundRect(cx - 12, y + 1, 24, 8, 2);
      ctx!.fill();

      // Monitor
      const mx = cx - 28;
      const my = y - 14;
      ctx!.fillStyle = "#0f172a";
      roundRect(mx - 14, my, 28, 18, 3);
      ctx!.fill();
      ctx!.fillStyle = isWorking ? accent : "#334155";
      roundRect(mx - 12, my + 2, 24, 14, 2);
      ctx!.fill();
      if (isWorking) {
        ctx!.fillStyle = "rgba(255,255,255,0.85)";
        const blink = ((now / 180) | 0) % 3;
        ctx!.fillRect(mx - 9, my + 5, 14, 2);
        ctx!.fillRect(mx - 9, my + 9, 8 + blink * 3, 2);
      }

      if (hasCoffee) drawTinyMug(cx + 22, y + 4);
    }

    function drawPantryCounter(now: number) {
      ctx!.fillStyle = "rgba(0,0,0,0.18)";
      roundRect(402, 74, 150, 34, 5);
      ctx!.fill();
      ctx!.fillStyle = "#44403c";
      roundRect(400, 82, 150, 22, [0, 0, 5, 5]);
      ctx!.fill();
      ctx!.fillStyle = "#e7e5e4";
      roundRect(398, 66, 154, 18, 4);
      ctx!.fill();

      // Espresso Machine
      ctx!.fillStyle = "#1c1917";
      roundRect(424, 48, 32, 26, 4);
      ctx!.fill();
      ctx!.fillStyle = "#dc2626";
      roundRect(426, 50, 28, 7, 2);
      ctx!.fill();
      const brewing = simList.some((a) => a.brewing);
      ctx!.fillStyle = brewing
        ? ((now / 200) | 0) % 2
          ? "#fbbf24"
          : "#ef4444"
        : "#22c55e";
      ctx!.beginPath();
      ctx!.arc(448, 53.5, 2.2, 0, Math.PI * 2);
      ctx!.fill();

      // Donuts
      ctx!.fillStyle = "#fef3c7";
      ctx!.beginPath();
      ctx!.ellipse(520, 74, 18, 7, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#f472b6";
      ctx!.beginPath();
      ctx!.arc(514, 73, 4.5, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = "#92400e";
      ctx!.beginPath();
      ctx!.arc(524, 74, 4.5, 0, Math.PI * 2);
      ctx!.fill();

      // Water Dispenser
      ctx!.fillStyle = "#f8fafc";
      roundRect(596, 72, 24, 32, 4);
      ctx!.fill();
      ctx!.fillStyle = "#38bdf8";
      roundRect(599, 50, 18, 23, 7);
      ctx!.fill();
    }

    function drawPantryBarTable() {
      const cx = 520;
      const cy = 188;
      for (const sx of [478, 562]) {
        ctx!.fillStyle = "#d97706";
        ctx!.beginPath();
        ctx!.ellipse(sx, cy - 3, 10, 5.5, 0, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.fillStyle = "#f5ebe0";
      ctx!.beginPath();
      ctx!.ellipse(cx, cy - 6, 28, 13, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.strokeStyle = "#a8a29e";
      ctx!.lineWidth = 2;
      ctx!.stroke();
    }

    function drawLoungeFurniture() {
      // Sofa
      const cx = 556;
      const cy = 504;
      ctx!.fillStyle = "#1e3a5f";
      roundRect(cx - 54, cy - 18, 108, 24, 9);
      ctx!.fill();
      ctx!.fillStyle = "#2563eb";
      roundRect(cx - 50, cy - 2, 100, 22, 6);
      ctx!.fill();
      ctx!.fillStyle = "#fbbf24";
      roundRect(cx - 41, cy - 8, 14, 11, 4);
      ctx!.fill();
      ctx!.roundRect(cx + 27, cy - 8, 14, 11, 4);
      ctx!.fill();

      // Armchair
      ctx!.fillStyle = "#0f766e";
      roundRect(466, 560, 34, 30, 8);
      ctx!.fill();
      ctx!.fillStyle = "#14b8a6";
      roundRect(472, 566, 24, 20, 5);
      ctx!.fill();

      // Coffee table
      ctx!.fillStyle = "#8d5524";
      roundRect(524, 564, 64, 17, 6);
      ctx!.fill();
    }

    function drawServerRack(x: number, y: number, now: number) {
      ctx!.fillStyle = "#0f172a";
      roundRect(x, y - 26, 42, 66, 5);
      ctx!.fill();
      ctx!.strokeStyle = "#334155";
      ctx!.lineWidth = 1.5;
      roundRect(x, y - 26, 42, 66, 5);
      ctx!.stroke();
      for (let row = 0; row < 4; row++) {
        const ry = y - 18 + row * 13;
        ctx!.fillStyle = "#1e293b";
        ctx!.fillRect(x + 5, ry, 32, 9);
        const on = (((now / 260) | 0) + row) % 3 !== 0;
        ctx!.fillStyle = on ? "#22d3ee" : "#334155";
        ctx!.beginPath();
        ctx!.arc(x + 10, ry + 4.5, 2, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function drawChibiAgent(a: SimAgent, now: number) {
      const p = PALETTES[a.id] || PALETTES.manager;
      const moving = a.path.length > 0;
      const step = moving ? Math.sin(a.walkPhase) : 0;
      const bob = moving
        ? Math.abs(Math.sin(a.walkPhase)) * -3
        : Math.sin(now * 0.003 + a.walkPhase) * -1.2;
      const isSelected = selectedRef.current === a.id;

      ctx!.save();
      ctx!.translate(a.x, a.y);

      if (isSelected) {
        ctx!.strokeStyle = "#22d3ee";
        ctx!.lineWidth = 2.5;
        ctx!.beginPath();
        ctx!.ellipse(0, 3, 17, 7, 0, 0, Math.PI * 2);
        ctx!.stroke();
      }

      ctx!.fillStyle =
        a.status === "working"
          ? "rgba(251, 146, 60, 0.38)"
          : "rgba(0, 0, 0, 0.28)";
      ctx!.beginPath();
      ctx!.ellipse(0, 3, 12, 5, 0, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.translate(0, bob + (a.sitting ? 6 : 0));

      // Legs
      if (!a.sitting) {
        ctx!.fillStyle = p.pants;
        roundRect(-8, -14 + step * 1.4, 6.5, 13, 3);
        ctx!.fill();
        roundRect(1.5, -14 - step * 1.4, 6.5, 13, 3);
        ctx!.fill();
      }

      // Coat / Torso
      ctx!.fillStyle = p.coat;
      roundRect(-11, -31, 22, 19, 6);
      ctx!.fill();
      ctx!.strokeStyle = "#111827";
      ctx!.lineWidth = 1.4;
      roundRect(-11, -31, 22, 19, 6);
      ctx!.stroke();

      // Arms
      const armSwing = moving ? step * 4 : 0;
      ctx!.fillStyle = p.coat;
      roundRect(-15, -29 + armSwing * 0.5, 5, 13, 2.5);
      ctx!.fill();
      roundRect(10, -29 - armSwing * 0.5, 5, 13, 2.5);
      ctx!.fill();

      if (a.hasCoffee && !(a.sitting && a.currentNode === a.homeDesk)) {
        drawTinyMug(15, -15 - armSwing * 0.5);
      }

      // Head
      ctx!.fillStyle = p.skin;
      roundRect(-12, -52, 24, 22, 9);
      ctx!.fill();
      ctx!.strokeStyle = "#111827";
      ctx!.lineWidth = 1.4;
      roundRect(-12, -52, 24, 22, 9);
      ctx!.stroke();

      // Hair
      ctx!.fillStyle = p.hair;
      if (a.dir === "up") {
        roundRect(-13, -55, 26, 21, 9);
        ctx!.fill();
      } else {
        roundRect(-13, -55, 26, 10, [9, 9, 3, 3]);
        ctx!.fill();
      }

      if (p.accessory === "headset") {
        ctx!.strokeStyle = "#38bdf8";
        ctx!.lineWidth = 2.5;
        ctx!.beginPath();
        ctx!.arc(0, -44, 13.5, Math.PI, 0);
        ctx!.stroke();
      } else if (p.accessory === "beret") {
        ctx!.fillStyle = "#f43f5e";
        ctx!.beginPath();
        ctx!.ellipse(-2, -56, 10, 4, -0.2, 0, Math.PI * 2);
        ctx!.fill();
      } else if (p.accessory === "cap") {
        ctx!.fillStyle = "#0284c7";
        roundRect(-12, -57, 26, 6, 3);
        ctx!.fill();
      }

      if (a.dir !== "up") {
        const lookX = a.dir === "left" ? -2 : a.dir === "right" ? 2 : 0;
        const blink = (now + a.walkPhase * 500) % 4200 < 130;
        ctx!.fillStyle = "#111827";
        if (blink) {
          ctx!.fillRect(-7 + lookX, -41, 4, 1.5);
          ctx!.fillRect(3 + lookX, -41, 4, 1.5);
        } else {
          ctx!.beginPath();
          ctx!.arc(-5 + lookX, -41, 2.1, 0, Math.PI * 2);
          ctx!.fill();
          ctx!.beginPath();
          ctx!.arc(5 + lookX, -41, 2.1, 0, Math.PI * 2);
          ctx!.fill();
        }
        if (p.accessory === "glasses") {
          ctx!.strokeStyle = "#1e293b";
          ctx!.lineWidth = 1.3;
          ctx!.beginPath();
          ctx!.arc(-5 + lookX, -41, 4.2, 0, Math.PI * 2);
          ctx!.stroke();
          ctx!.beginPath();
          ctx!.arc(5 + lookX, -41, 4.2, 0, Math.PI * 2);
          ctx!.stroke();
        }
      }

      if (a.status === "working" && a.currentNode === a.homeDesk) {
        ctx!.fillStyle = "#fbbf24";
        ctx!.font = '13px "Segoe UI Emoji", sans-serif';
        ctx!.textAlign = "center";
        ctx!.fillText("⚡", 16, -52 + Math.sin(now * 0.01) * 3);
      }

      ctx!.restore();
    }

    function drawOverlays(now: number) {
      for (const a of simList) {
        const p = PALETTES[a.id] || PALETTES.manager;
        const isSelected = selectedRef.current === a.id;
        ctx!.font = 'bold 10px "Segoe UI", sans-serif';
        const tagW = ctx!.measureText(a.name).width + 18;
        const tx = a.x - tagW / 2;
        const ty = a.y + 8;

        ctx!.fillStyle = isSelected
          ? "rgba(8, 145, 178, 0.95)"
          : "rgba(15, 23, 42, 0.85)";
        roundRect(tx, ty, tagW, 16, 8);
        ctx!.fill();
        ctx!.fillStyle =
          a.status === "working"
            ? "#fb923c"
            : a.status === "error"
              ? "#f87171"
              : p.accent;
        ctx!.beginPath();
        ctx!.arc(tx + 7, ty + 8, 3, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = "#f8fafc";
        ctx!.textAlign = "left";
        ctx!.textBaseline = "middle";
        ctx!.fillText(a.name, tx + 13, ty + 8.5);

        if (a.bubble) {
          ctx!.font = '600 10.5px "Segoe UI", sans-serif';
          const padX = 9;
          const bw = ctx!.measureText(a.bubble).width + padX * 2;
          const bh = 22;
          const floatY =
            a.y - 80 + Math.sin(now * 0.004 + a.walkPhase) * 1.5;
          const bx = Math.max(18, Math.min(WORLD_W - bw - 18, a.x - bw / 2));

          ctx!.fillStyle = a.status === "working" ? "#fff7ed" : "#ffffff";
          roundRect(bx, floatY, bw, bh, 8);
          ctx!.fill();
          ctx!.strokeStyle = a.status === "working" ? "#f97316" : "#1e293b";
          ctx!.lineWidth = 1.6;
          roundRect(bx, floatY, bw, bh, 8);
          ctx!.stroke();
          ctx!.fillStyle = "#0f172a";
          ctx!.fillText(a.bubble, bx + padX, floatY + bh / 2 + 0.5);
        }
      }
    }

    function updateSim(dt: number) {
      const live = statesRef.current;
      const missionActive = live.manager?.status === "busy";

      const someoneBrewing = simList.some((a) => a.brewing);
      steamAcc += dt * (someoneBrewing ? 9 : 2.2);
      while (steamAcc >= 1) {
        steamAcc -= 1;
        particles.push({
          x: 440 + (Math.random() - 0.5) * 10,
          y: 66,
          vx: (Math.random() - 0.5) * 8,
          vy: -16 - Math.random() * 12,
          life: 1,
          size: someoneBrewing ? 4.5 : 3,
        });
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 0.85;
        if (p.life <= 0) particles.splice(i, 1);
      }

      for (const a of simList) {
        const rt = live[a.id];
        const nextStatus =
          rt?.status === "busy"
            ? "working"
            : rt?.status === "error"
              ? "error"
              : "idle";

        if (nextStatus === "working" && a.status !== "working") {
          const taskText = rt?.currentTask?.slice(0, 28) || "Working...";
          a.status = "working";
          a.bubble = `⚡ ${taskText}`;
          a.bubbleTimer = 999;
          sendAgentTo(a, a.homeDesk, a.bubble, 999);
        } else if (nextStatus !== "working" && a.status === "working") {
          a.status = nextStatus;
          a.bubble = nextStatus === "error" ? "⚠️ Error!" : "✅ Done!";
          a.bubbleTimer = 3.5;
          a.waitTimer = 1.5 + Math.random() * 2;
        } else {
          a.status = nextStatus;
        }

        if (a.coffeeTimer > 0) {
          a.coffeeTimer -= dt;
          if (a.coffeeTimer <= 0) a.hasCoffee = false;
        }
        if (a.bubbleTimer > 0 && a.status !== "working" && !missionActive) {
          a.bubbleTimer -= dt;
          if (a.bubbleTimer <= 0) a.bubble = "";
        }

        if (a.path.length > 0) {
          a.sitting = false;
          a.brewing = false;
          const nextKey = a.path[0];
          const target = NODES[nextKey];
          const dx = target.x - a.x;
          const dy = target.y - a.y;
          const dist = Math.hypot(dx, dy);
          const speed = a.status === "working" || missionActive ? 155 : 88;

          if (Math.abs(dx) > Math.abs(dy)) {
            a.dir = dx >= 0 ? "right" : "left";
          } else {
            a.dir = dy >= 0 ? "down" : "up";
          }
          a.walkPhase += dt * (a.status === "working" ? 13 : 8.5);

          if (dist <= speed * dt) {
            a.x = target.x;
            a.y = target.y;
            a.currentNode = nextKey;
            a.path.shift();
            if (a.path.length === 0) {
              const dest = NODES[a.currentNode];
              if (dest.dir) a.dir = dest.dir;
              a.sitting = Boolean(dest.sit);
              if (a.status === "working" || missionActive) {
                a.sitting = true;
                a.dir = "down";
                if (a.pendingBubble) a.bubble = a.pendingBubble;
              } else {
                a.waitTimer = a.pendingDur || 4.5;
                if (a.pendingBubble) {
                  a.bubble = a.pendingBubble;
                  a.bubbleTimer = Math.min(a.waitTimer, 4.5);
                }
                if (a.currentNode === "coffee_spot") a.brewing = true;
              }
            }
          } else {
            a.x += (dx / dist) * speed * dt;
            a.y += (dy / dist) * speed * dt;
          }
        } else if (a.status === "working") {
          if (a.currentNode !== a.homeDesk) {
            sendAgentTo(a, a.homeDesk, a.bubble, 999);
          } else {
            a.sitting = true;
            a.dir = "down";
          }
        } else if (missionActive) {
          if (a.currentNode !== a.homeDesk && a.targetNode !== a.homeDesk) {
            sendAgentTo(a, a.homeDesk, "📋 Standby...", 999);
          } else if (a.currentNode === a.homeDesk) {
            a.sitting = true;
            a.dir = "down";
            if (!a.bubble) a.bubble = "📋 Standby...";
          }
        } else {
          a.waitTimer -= dt;
          if (a.waitTimer <= 0) {
            if (a.pendingCoffee) {
              a.hasCoffee = true;
              a.coffeeTimer = 24;
              a.pendingCoffee = false;
              a.brewing = false;
            }
            pickIdle(a);
          }
        }
      }
    }

    function render(now: number) {
      const { scale, dpr } = viewRef.current;
      ctx!.save();
      ctx!.scale(scale * dpr, scale * dpr);
      ctx!.clearRect(0, 0, WORLD_W, WORLD_H);

      drawFloorAndWalls(now);

      const drawables: { sortY: number; draw: () => void }[] = [];

      drawables.push({ sortY: 102, draw: () => drawPantryCounter(now) });
      drawables.push({ sortY: 192, draw: () => drawPantryBarTable() });
      drawables.push({ sortY: 504, draw: () => drawLoungeFurniture() });
      drawables.push({ sortY: 484, draw: () => drawServerRack(44, 474, now) });

      // Partition walls with doorway openings
      drawables.push({ sortY: 256, draw: () => drawPartitionWall(24, 218, 256, false) });
      drawables.push({ sortY: 256, draw: () => drawPartitionWall(282, 488, 256, false) });
      drawables.push({ sortY: 256, draw: () => drawPartitionWall(552, 753, 256, false) });
      drawables.push({ sortY: 256, draw: () => drawPartitionWall(817, 1016, 256, false) });

      drawables.push({
        sortY: 452,
        draw: () =>
          drawPartitionWall(
            24,
            203,
            452,
            true,
            "R.03 · IT ENGINEERING",
            "#1e293b",
            "#7dd3fc"
          ),
      });
      drawables.push({ sortY: 452, draw: () => drawPartitionWall(267, 524, 452, true) });
      drawables.push({ sortY: 452, draw: () => drawPartitionWall(588, 753, 452, true) });
      drawables.push({
        sortY: 452,
        draw: () =>
          drawPartitionWall(
            817,
            1016,
            452,
            true,
            "R.04 · QUALITY LAB",
            "#ccfbf1",
            "#134e4a"
          ),
      });

      // Chairs & Desks for all 9 agents
      for (const agent of AGENTS) {
        const deskNode = NODES[HOME_DESK[agent.id]];
        const sim = simAgents[agent.id];
        const isWorking = sim.status === "working" && sim.currentNode === sim.homeDesk;
        const isSelected = selectedRef.current === agent.id;
        const accent = PALETTES[agent.id]?.accent || "#38bdf8";

        drawables.push({
          sortY: deskNode.y - 14,
          draw: () => drawOfficeChair(deskNode.x, deskNode.y - 10, accent),
        });
        drawables.push({
          sortY: deskNode.y + 20,
          draw: () =>
            drawAgentDesk(
              deskNode.x,
              deskNode.y + 16,
              agent.id,
              isWorking,
              isSelected,
              sim.hasCoffee && sim.currentNode === sim.homeDesk,
              now
            ),
        });
      }

      // All 9 Chibi Characters
      for (const a of simList) {
        drawables.push({
          sortY: a.y,
          draw: () => drawChibiAgent(a, now),
        });
      }

      drawables.sort((a, b) => a.sortY - b.sortY);
      for (const d of drawables) d.draw();

      for (const p of particles) {
        ctx!.fillStyle = `rgba(255, 255, 255, ${p.life * 0.55})`;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size * (1.3 - p.life * 0.4), 0, Math.PI * 2);
        ctx!.fill();
      }

      drawOverlays(now);
      ctx!.restore();
    }

    let rafId = 0;
    let last = performance.now();
    function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      updateSim(dt);
      render(now);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    function handleCanvasClick(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const wx = ((e.clientX - rect.left) / rect.width) * WORLD_W;
      const wy = ((e.clientY - rect.top) / rect.height) * WORLD_H;

      // Check characters first, then desks
      let picked: string | null = null;
      let bestDist = 36;
      for (const a of simList) {
        const d = Math.hypot(wx - a.x, wy - (a.y - 24));
        if (d < bestDist) {
          bestDist = d;
          picked = a.id;
        }
      }
      if (!picked) {
        for (const agent of AGENTS) {
          const desk = NODES[HOME_DESK[agent.id]];
          if (
            Math.abs(wx - desk.x) < 52 &&
            Math.abs(wy - (desk.y + 12)) < 28
          ) {
            picked = agent.id;
            break;
          }
        }
      }
      if (picked) onSelectRef.current(picked);
    }

    canvas.addEventListener("click", handleCanvasClick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      canvas.removeEventListener("click", handleCanvasClick);
    };
  }, []);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
          2.5D Virtual AI Office — 9 Agents
        </h2>
        <span className="text-xs text-slate-400">
          Click any character or desk to command
        </span>
      </div>

      <div
        ref={stageRef}
        className="flex aspect-[1040/700] min-h-[380px] w-full items-center justify-center rounded-2xl border border-slate-800 bg-[#141724] p-1 shadow-2xl"
      >
        <canvas
          ref={canvasRef}
          aria-label="2.5D Virtual AI Office"
          className="cursor-pointer rounded-xl"
        />
      </div>

      {/* Compact 9-Agent Roster Strip */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
        {AGENTS.map((agent) => {
          const status = agentStates[agent.id]?.status || "online";
          const isBusy = status === "busy";
          const isSelected = selectedAgentId === agent.id;

          return (
            <button
              key={agent.id}
              type="button"
              onClick={() => onSelectAgent(agent.id)}
              className={`flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                isSelected
                  ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                  : isBusy
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              <span className="truncate font-semibold">{agent.name}</span>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isBusy
                    ? "animate-ping bg-amber-400"
                    : status === "error"
                      ? "bg-rose-400"
                      : "bg-emerald-400"
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
