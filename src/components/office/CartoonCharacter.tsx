"use client";

import type { AgentConfig, AgentStatus } from "@/types/office";

interface CharacterAppearance {
  skin: string;
  hair: string;
  hairStyle: "short" | "spiky" | "bob" | "bun" | "side";
  shirt: string;
  pants: string;
  accessory?: "tie" | "glasses" | "headset" | "cap" | "beret";
}

const APPEARANCES: Record<string, CharacterAppearance> = {
  manager: {
    skin: "#f4c7a1",
    hair: "#1e293b",
    hairStyle: "side",
    shirt: "#06b6d4",
    pants: "#1e293b",
    accessory: "tie",
  },
  pm: {
    skin: "#e8b48a",
    hair: "#78350f",
    hairStyle: "bob",
    shirt: "#38bdf8",
    pants: "#334155",
    accessory: "glasses",
  },
  researcher: {
    skin: "#f7d5ba",
    hair: "#4c1d95",
    hairStyle: "bun",
    shirt: "#8b5cf6",
    pants: "#1e1b4b",
    accessory: "glasses",
  },
  uiux: {
    skin: "#f1c29b",
    hair: "#ec4899",
    hairStyle: "bob",
    shirt: "#d946ef",
    pants: "#312e81",
    accessory: "beret",
  },
  backend: {
    skin: "#d99b6c",
    hair: "#0f172a",
    hairStyle: "short",
    shirt: "#10b981",
    pants: "#0f172a",
    accessory: "headset",
  },
  frontend: {
    skin: "#f5cba7",
    hair: "#b45309",
    hairStyle: "spiky",
    shirt: "#14b8a6",
    pants: "#1e293b",
  },
  devops: {
    skin: "#c68642",
    hair: "#334155",
    hairStyle: "short",
    shirt: "#84cc16",
    pants: "#1e293b",
    accessory: "cap",
  },
  qa: {
    skin: "#f3c6a5",
    hair: "#991b1b",
    hairStyle: "bun",
    shirt: "#f59e0b",
    pants: "#27272a",
    accessory: "glasses",
  },
  reviewer: {
    skin: "#e5b887",
    hair: "#475569",
    hairStyle: "side",
    shirt: "#f97316",
    pants: "#18181b",
    accessory: "glasses",
  },
};

interface CartoonCharacterProps {
  agent: AgentConfig;
  status: AgentStatus;
  selected: boolean;
  isWalking: boolean;
  facingLeft: boolean;
  idleEmoji: string;
  x: number;
  y: number;
  onSelect: (agentId: string) => void;
}

export function CartoonCharacter({
  agent,
  status,
  selected,
  isWalking,
  facingLeft,
  idleEmoji,
  x,
  y,
  onSelect,
}: CartoonCharacterProps) {
  const look = APPEARANCES[agent.id] || APPEARANCES.manager;
  const isBusy = status === "busy";
  const isError = status === "error";

  return (
    <button
      type="button"
      onClick={() => onSelect(agent.id)}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transition:
          "left 2.2s cubic-bezier(0.45, 0.05, 0.55, 0.95), top 2.2s cubic-bezier(0.45, 0.05, 0.55, 0.95)",
        zIndex: Math.round(y) + (selected ? 40 : 10),
      }}
      className="group absolute -translate-x-1/2 -translate-y-3/4 cursor-pointer select-none focus:outline-none"
      title={`${agent.name} (${agent.role})`}
    >
      {/* Floating bubble */}
      <div className="mb-0.5 flex justify-center">
        {isBusy ? (
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-md">
            <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-slate-950" />
            Working
          </span>
        ) : isError ? (
          <span className="inline-flex items-center rounded-full border-2 border-slate-900 bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md">
            !
          </span>
        ) : (
          <span className="rounded-full border border-slate-700/80 bg-slate-900/90 px-1.5 py-0.5 text-[10px] opacity-85 shadow transition group-hover:opacity-100">
            {idleEmoji}
          </span>
        )}
      </div>

      {/* Cartoon Human SVG */}
      <div
        className={`relative mx-auto w-11 sm:w-12 ${
          isWalking
            ? "animate-cartoon-walk"
            : isBusy
              ? "animate-cartoon-work"
              : ""
        }`}
      >
        {/* Selection ring on floor */}
        {selected && (
          <div className="absolute -bottom-1 left-1/2 h-3.5 w-10 -translate-x-1/2 rounded-full border-2 border-cyan-300 bg-cyan-400/25 shadow-[0_0_14px_rgba(34,211,238,0.85)]" />
        )}

        <svg
          viewBox="0 0 64 78"
          className={`h-auto w-full drop-shadow-[0_4px_3px_rgba(2,6,23,0.7)] ${
            facingLeft ? "-scale-x-100" : ""
          }`}
        >
          {/* Ground shadow */}
          <ellipse cx="32" cy="72" rx="14" ry="4.5" fill="rgba(2,6,23,0.45)" />

          {/* Legs */}
          <rect
            x="23"
            y="53"
            width="7"
            height="16"
            rx="3.5"
            fill={look.pants}
            stroke="#0f172a"
            strokeWidth="2.5"
          />
          <rect
            x="34"
            y="53"
            width="7"
            height="16"
            rx="3.5"
            fill={look.pants}
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Shoes */}
          <ellipse
            cx="26.5"
            cy="69"
            rx="5"
            ry="3"
            fill="#0f172a"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <ellipse
            cx="37.5"
            cy="69"
            rx="5"
            ry="3"
            fill="#0f172a"
            stroke="#0f172a"
            strokeWidth="1.5"
          />

          {/* Arms */}
          <rect
            x="13"
            y="36"
            width="7"
            height="16"
            rx="3.5"
            fill={look.shirt}
            stroke="#0f172a"
            strokeWidth="2.5"
          />
          <rect
            x="44"
            y="36"
            width="7"
            height="16"
            rx="3.5"
            fill={look.shirt}
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Torso */}
          <rect
            x="19"
            y="34"
            width="26"
            height="22"
            rx="7"
            fill={look.shirt}
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Tie accessory */}
          {look.accessory === "tie" && (
            <polygon
              points="32,36 29,43 32,51 35,43"
              fill="#f43f5e"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          )}

          {/* Head */}
          <circle
            cx="32"
            cy="21"
            r="13.5"
            fill={look.skin}
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Hair */}
          {look.hairStyle === "short" && (
            <path
              d="M18.5 20 C18.5 10, 45.5 10, 45.5 20 C42 15, 22 15, 18.5 20 Z"
              fill={look.hair}
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}
          {look.hairStyle === "side" && (
            <path
              d="M18.5 21 C18 9, 46 8, 45.5 21 C41 13, 27 16, 18.5 21 Z"
              fill={look.hair}
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}
          {look.hairStyle === "spiky" && (
            <path
              d="M18.5 19 L22 9 L28 13 L33 6 L38 13 L44 9 L45.5 19 C40 15, 24 15, 18.5 19 Z"
              fill={look.hair}
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}
          {look.hairStyle === "bob" && (
            <path
              d="M17.5 24 C17 9, 47 9, 46.5 24 L44 28 L42 18 C36 14, 28 14, 22 18 L20 28 Z"
              fill={look.hair}
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}
          {look.hairStyle === "bun" && (
            <>
              <circle
                cx="32"
                cy="6.5"
                r="5.5"
                fill={look.hair}
                stroke="#0f172a"
                strokeWidth="2.2"
              />
              <path
                d="M18.5 20 C18.5 10, 45.5 10, 45.5 20 C41 15, 23 15, 18.5 20 Z"
                fill={look.hair}
                stroke="#0f172a"
                strokeWidth="2.2"
              />
            </>
          )}

          {/* Cap or Beret */}
          {look.accessory === "cap" && (
            <path
              d="M18 15 C20 6, 44 6, 46 15 L51 16 L18 16 Z"
              fill="#0284c7"
              stroke="#0f172a"
              strokeWidth="2"
            />
          )}
          {look.accessory === "beret" && (
            <ellipse
              cx="30"
              cy="10"
              rx="11"
              ry="4.5"
              transform="rotate(-10 30 10)"
              fill="#f43f5e"
              stroke="#0f172a"
              strokeWidth="2"
            />
          )}

          {/* Eyes & Smile */}
          <circle cx="27" cy="22" r="2" fill="#0f172a" />
          <circle cx="37" cy="22" r="2" fill="#0f172a" />
          <path
            d="M28 27 Q32 30.5 36 27"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Glasses */}
          {look.accessory === "glasses" && (
            <g stroke="#0f172a" strokeWidth="1.8" fill="rgba(255,255,255,0.2)">
              <rect x="22.5" y="19" width="8" height="6" rx="2" />
              <rect x="33.5" y="19" width="8" height="6" rx="2" />
              <line x1="30.5" y1="22" x2="33.5" y2="22" />
            </g>
          )}

          {/* Headset */}
          {look.accessory === "headset" && (
            <g>
              <path
                d="M18 21 C18 9, 46 9, 46 21"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
              <rect
                x="15.5"
                y="18"
                width="4"
                height="7"
                rx="2"
                fill="#0284c7"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <rect
                x="44.5"
                y="18"
                width="4"
                height="7"
                rx="2"
                fill="#0284c7"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Name tag */}
      <div
        className={`mt-0.5 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-bold shadow-md transition ${
          selected
            ? "border-cyan-300 bg-cyan-500 text-slate-950"
            : isBusy
              ? "border-amber-400 bg-slate-900/95 text-amber-300"
              : "border-slate-700 bg-slate-900/90 text-slate-100 group-hover:border-cyan-400/70"
        }`}
      >
        {agent.name}
      </div>
    </button>
  );
}
