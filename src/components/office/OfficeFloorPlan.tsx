"use client";

import { useEffect, useState } from "react";
import { Building2, Coffee, Users } from "lucide-react";
import { AGENTS } from "@/lib/agents";
import type { AgentRuntimeState } from "@/types/office";
import { CartoonCharacter } from "./CartoonCharacter";

interface OfficeFloorPlanProps {
  agentStates: Record<string, AgentRuntimeState>;
  selectedAgentId: string;
  onSelectAgent: (agentId: string) => void;
}

interface Point {
  x: number;
  y: number;
}

const DESK_POSITIONS: Record<string, Point> = {
  manager: { x: 16, y: 24 },
  pm: { x: 34, y: 24 },
  researcher: { x: 66, y: 24 },
  uiux: { x: 84, y: 24 },
  backend: { x: 13, y: 79 },
  frontend: { x: 26, y: 79 },
  devops: { x: 39, y: 79 },
  qa: { x: 66, y: 79 },
  reviewer: { x: 84, y: 79 },
};

// Idle roaming spots across Coffee Lounge, Meeting Room, and central corridors
const ROAM_WAYPOINTS: Point[] = [
  { x: 20, y: 50 }, // Meeting Room left
  { x: 30, y: 52 }, // Meeting Room right
  { x: 25, y: 47 }, // Meeting Room top
  { x: 68, y: 49 }, // Coffee Lounge sofa
  { x: 78, y: 52 }, // Coffee Lounge espresso bar
  { x: 85, y: 48 }, // Coffee Lounge corner
  { x: 50, y: 34 }, // Upper corridor
  { x: 50, y: 51 }, // Center hub
  { x: 50, y: 67 }, // Lower corridor
  { x: 24, y: 34 }, // Executive walkway
  { x: 75, y: 34 }, // Studio walkway
  { x: 27, y: 68 }, // Engineering walkway
  { x: 75, y: 68 }, // QA walkway
];

const IDLE_EMOJIS = ["☕", "💬", "💡", "🎧", "✨"];

interface CharMotionState {
  x: number;
  y: number;
  facingLeft: boolean;
  isWalking: boolean;
  idleEmoji: string;
}

function createInitialPositions(): Record<string, CharMotionState> {
  const initial: Record<string, CharMotionState> = {};
  AGENTS.forEach((agent, idx) => {
    const spot = ROAM_WAYPOINTS[idx % ROAM_WAYPOINTS.length];
    initial[agent.id] = {
      x: spot.x,
      y: spot.y,
      facingLeft: idx % 2 === 1,
      isWalking: false,
      idleEmoji: IDLE_EMOJIS[idx % IDLE_EMOJIS.length],
    };
  });
  return initial;
}

export function OfficeFloorPlan({
  agentStates,
  selectedAgentId,
  onSelectAgent,
}: OfficeFloorPlanProps) {
  const [positions, setPositions] = useState<Record<string, CharMotionState>>(
    createInitialPositions
  );

  // Immediately send busy agents to their division desk, and let online agents roam
  useEffect(() => {
    const moveTimer = setInterval(() => {
      setPositions((prev) => {
        const next: Record<string, CharMotionState> = { ...prev };
        for (const agent of AGENTS) {
          const status = agentStates[agent.id]?.status || "online";
          const current = prev[agent.id] || {
            x: 50,
            y: 50,
            facingLeft: false,
            isWalking: false,
            idleEmoji: "☕",
          };

          if (status === "busy") {
            const desk = DESK_POSITIONS[agent.id];
            const dist =
              Math.abs(current.x - desk.x) + Math.abs(current.y - desk.y);
            next[agent.id] = {
              x: desk.x,
              y: desk.y,
              facingLeft: desk.x < current.x ? true : false,
              isWalking: dist > 1.5,
              idleEmoji: "⚙️",
            };
          } else if (Math.random() < 0.45) {
            const target =
              ROAM_WAYPOINTS[Math.floor(Math.random() * ROAM_WAYPOINTS.length)];
            // Slight jitter so characters don't stack on exact same pixel
            const tx = target.x + (Math.random() * 4 - 2);
            const ty = target.y + (Math.random() * 3 - 1.5);
            next[agent.id] = {
              x: tx,
              y: ty,
              facingLeft: tx < current.x,
              isWalking: true,
              idleEmoji:
                IDLE_EMOJIS[Math.floor(Math.random() * IDLE_EMOJIS.length)],
            };
          } else {
            next[agent.id] = { ...current, isWalking: false };
          }
        }
        return next;
      });
    }, 2200);

    return () => clearInterval(moveTimer);
  }, [agentStates]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Isometric Cartoon HQ — 4 Divisions &amp; Common Rooms
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-cyan-400" />
            Online: Free Roam
          </span>
          <span className="inline-flex items-center gap-1">
            <Coffee className="h-3.5 w-3.5 text-amber-400" />
            Busy: At Division Desk
          </span>
        </div>
      </div>

      {/* Isometric 2.5D Cartoon Office Map */}
      <div className="relative aspect-[16/11] min-h-[420px] w-full overflow-hidden rounded-2xl border-2 border-slate-800 bg-slate-900 shadow-2xl">
        {/* Isometric SVG Scene */}
        <svg
          viewBox="0 0 1000 680"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <pattern
              id="gridFloor"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="1"
              />
            </pattern>
            <pattern
              id="cafeTiles"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <rect width="12" height="12" fill="rgba(251,191,36,0.06)" />
              <rect
                x="12"
                y="12"
                width="12"
                height="12"
                fill="rgba(251,191,36,0.06)"
              />
            </pattern>
          </defs>

          {/* Corridor & Base Floor */}
          <rect width="1000" height="680" fill="#0f172a" />
          <rect width="1000" height="680" fill="url(#gridFloor)" />

          {/* Central Corridor Rug */}
          <rect
            x="455"
            y="24"
            width="90"
            height="632"
            rx="14"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="30"
            y="235"
            width="940"
            height="36"
            rx="10"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="30"
            y="412"
            width="940"
            height="36"
            rx="10"
            fill="#1e293b"
            stroke="#334155"
            strokeWidth="2"
          />

          {/* ROOM 1: Executive & Product Suite (Top Left) */}
          <g>
            {/* 2.5D Raised Wall */}
            <rect
              x="26"
              y="22"
              width="420"
              height="205"
              rx="18"
              fill="#083344"
              stroke="#22d3ee"
              strokeWidth="3"
            />
            <rect
              x="26"
              y="44"
              width="420"
              height="183"
              rx="14"
              fill="#0f293a"
            />
            <text
              x="44"
              y="38"
              fill="#67e8f9"
              fontSize="13"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ROOM 1 · EXECUTIVE &amp; PRODUCT SUITE
            </text>
            {/* Whiteboard */}
            <rect
              x="295"
              y="54"
              width="120"
              height="26"
              rx="4"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            <line
              x1="305"
              y1="65"
              x2="375"
              y2="65"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="305"
              y1="72"
              x2="355"
              y2="72"
              stroke="#f43f5e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* ROOM 2: Research & Design Studio (Top Right) */}
          <g>
            <rect
              x="554"
              y="22"
              width="420"
              height="205"
              rx="18"
              fill="#2e1065"
              stroke="#a78bfa"
              strokeWidth="3"
            />
            <rect
              x="554"
              y="44"
              width="420"
              height="183"
              rx="14"
              fill="#1e1b4b"
            />
            <text
              x="572"
              y="38"
              fill="#ddd6fe"
              fontSize="13"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ROOM 2 · RESEARCH &amp; DESIGN STUDIO
            </text>
            {/* Design Easel / Color Swatches */}
            <rect
              x="850"
              y="54"
              width="95"
              height="26"
              rx="6"
              fill="#312e81"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <circle cx="870" cy="67" r="6" fill="#f472b6" />
            <circle cx="892" cy="67" r="6" fill="#38bdf8" />
            <circle cx="914" cy="67" r="6" fill="#fbbf24" />
          </g>

          {/* SPECIAL ROOM: Central Meeting Room (Middle Left) */}
          <g>
            <rect
              x="26"
              y="276"
              width="420"
              height="130"
              rx="18"
              fill="#1e293b"
              stroke="#64748b"
              strokeWidth="3"
            />
            <rect
              x="26"
              y="296"
              width="420"
              height="110"
              rx="14"
              fill="#172033"
            />
            <text
              x="44"
              y="291"
              fill="#cbd5e1"
              fontSize="12"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              SPECIAL · CENTRAL MEETING ROOM
            </text>
            {/* Oval Conference Table */}
            <ellipse
              cx="236"
              cy="352"
              rx="95"
              ry="34"
              fill="#78350f"
              stroke="#0f172a"
              strokeWidth="3"
            />
            <ellipse
              cx="236"
              cy="348"
              rx="88"
              ry="28"
              fill="#92400e"
              stroke="#b45309"
              strokeWidth="1.5"
            />
            {/* Chairs */}
            <circle cx="130" cy="350" r="10" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="342" cy="350" r="10" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="200" cy="312" r="9" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="272" cy="312" r="9" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="200" cy="389" r="9" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="272" cy="389" r="9" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          </g>

          {/* SPECIAL ROOM: Coffee Lounge & Pantry (Middle Right) */}
          <g>
            <rect
              x="554"
              y="276"
              width="420"
              height="130"
              rx="18"
              fill="#422006"
              stroke="#fbbf24"
              strokeWidth="3"
            />
            <rect
              x="554"
              y="296"
              width="420"
              height="110"
              rx="14"
              fill="#29180b"
            />
            <rect
              x="554"
              y="296"
              width="420"
              height="110"
              rx="14"
              fill="url(#cafeTiles)"
            />
            <text
              x="572"
              y="291"
              fill="#fde68a"
              fontSize="12"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              SPECIAL · COFFEE LOUNGE &amp; PANTRY
            </text>
            {/* Cartoon Sofa */}
            <rect
              x="585"
              y="320"
              width="110"
              height="44"
              rx="12"
              fill="#e11d48"
              stroke="#0f172a"
              strokeWidth="3"
            />
            <rect
              x="593"
              y="334"
              width="94"
              height="24"
              rx="6"
              fill="#f43f5e"
            />
            {/* Espresso Counter */}
            <rect
              x="760"
              y="314"
              width="135"
              height="36"
              rx="8"
              fill="#b45309"
              stroke="#0f172a"
              strokeWidth="3"
            />
            <rect
              x="795"
              y="320"
              width="28"
              height="20"
              rx="4"
              fill="#cbd5e1"
              stroke="#0f172a"
              strokeWidth="2"
            />
            {/* Potted Plant */}
            <circle
              cx="935"
              cy="345"
              r="18"
              fill="#15803d"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            <circle cx="930" cy="340" r="8" fill="#22c55e" />
          </g>

          {/* ROOM 3: IT Engineering Floor (Bottom Left) */}
          <g>
            <rect
              x="26"
              y="454"
              width="420"
              height="204"
              rx="18"
              fill="#064e3b"
              stroke="#34d399"
              strokeWidth="3"
            />
            <rect
              x="26"
              y="476"
              width="420"
              height="182"
              rx="14"
              fill="#052e2b"
            />
            <text
              x="44"
              y="470"
              fill="#6ee7b7"
              fontSize="13"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ROOM 3 · IT ENGINEERING FLOOR
            </text>
            {/* Server Racks */}
            <rect
              x="46"
              y="486"
              width="46"
              height="24"
              rx="4"
              fill="#0f172a"
              stroke="#10b981"
              strokeWidth="2"
            />
            <circle cx="56" cy="498" r="3" fill="#22c55e" />
            <circle cx="67" cy="498" r="3" fill="#38bdf8" />
          </g>

          {/* ROOM 4: Quality & Audit Lab (Bottom Right) */}
          <g>
            <rect
              x="554"
              y="454"
              width="420"
              height="204"
              rx="18"
              fill="#451a03"
              stroke="#f59e0b"
              strokeWidth="3"
            />
            <rect
              x="554"
              y="476"
              width="420"
              height="182"
              rx="14"
              fill="#271708"
            />
            <text
              x="572"
              y="470"
              fill="#fcd34d"
              fontSize="13"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ROOM 4 · QUALITY &amp; AUDIT LAB
            </text>
          </g>

          {/* Interactive Cartoon Desks for all 9 Agents */}
          {AGENTS.map((agent) => {
            const pos = DESK_POSITIONS[agent.id];
            const dx = (pos.x / 100) * 1000;
            const dy = (pos.y / 100) * 680 - 24;
            const isBusy = agentStates[agent.id]?.status === "busy";
            const isSelected = selectedAgentId === agent.id;

            return (
              <g
                key={agent.id}
                onClick={() => onSelectAgent(agent.id)}
                className="cursor-pointer"
              >
                {/* Desk Shadow */}
                <rect
                  x={dx - 44}
                  y={dy - 12}
                  width="88"
                  height="40"
                  rx="8"
                  fill="rgba(2,6,23,0.45)"
                />
                {/* Isometric 2.5D Desk Top */}
                <rect
                  x={dx - 44}
                  y={dy - 18}
                  width="88"
                  height="34"
                  rx="8"
                  fill="#334155"
                  stroke={isSelected ? "#22d3ee" : isBusy ? "#fbbf24" : "#0f172a"}
                  strokeWidth={isSelected ? "3" : "2.5"}
                />
                {/* Monitor */}
                <rect
                  x={dx - 18}
                  y={dy - 26}
                  width="36"
                  height="20"
                  rx="4"
                  fill={isBusy ? "#0891b2" : "#0f172a"}
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                {isBusy && (
                  <line
                    x1={dx - 11}
                    y1={dy - 16}
                    x2={dx + 11}
                    y2={dy - 16}
                    stroke="#fde047"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}
                {/* Desk Label */}
                <text
                  x={dx}
                  y={dy + 42}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {agent.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Walking / Working Cartoon Human Characters */}
        {AGENTS.map((agent) => {
          const motion = positions[agent.id] || {
            x: 50,
            y: 50,
            facingLeft: false,
            isWalking: false,
            idleEmoji: "☕",
          };
          const status = agentStates[agent.id]?.status || "online";

          return (
            <CartoonCharacter
              key={agent.id}
              agent={agent}
              status={status}
              selected={selectedAgentId === agent.id}
              isWalking={motion.isWalking}
              facingLeft={motion.facingLeft}
              idleEmoji={motion.idleEmoji}
              x={motion.x}
              y={motion.y}
              onSelect={onSelectAgent}
            />
          );
        })}
      </div>

      {/* Quick Roster Strip for 1-click selection */}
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
