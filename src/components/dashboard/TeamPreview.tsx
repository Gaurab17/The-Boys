"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, Edit3, Zap } from "lucide-react";
import type { Position } from "@/lib/mock-data";
import { playerColor } from "@/lib/mock-data";

interface TeamPlayer {
  id: string;
  name: string;
  initials: string;
  position: Position;
}

interface TeamPreviewProps {
  id: string;
  name: string;
  theme: "mamba" | "blaugrana";
  players: TeamPlayer[];
  isAdmin: boolean;
  onShuffle?: () => void;
  onEdit?: () => void;
}

const POSITION_SHORT: Record<Position, string> = {
  goalkeeper: "GK",
  defender: "DEF",
  midfielder: "MID",
  forward: "FWD",
  flexible: "FLX",
};

const POSITION_COLOR: Record<Position, string> = {
  goalkeeper: "#d6ad45",
  defender: "#78c69b",
  midfielder: "#8b5cf6",
  forward: "#ef6a76",
  flexible: "#a8a3ad",
};

export function TeamPreview({
  name,
  theme,
  players,
  isAdmin,
  onShuffle,
  onEdit,
}: TeamPreviewProps) {
  const [view, setView] = useState<"list" | "formation">("list");

  const isMamba = theme === "mamba";
  const accentColor = isMamba ? "#8b5cf6" : "#6b7280";
  const accentBg = isMamba
    ? "rgba(91, 33, 182, 0.15)"
    : "rgba(107, 114, 128, 0.1)";
  const accentBorder = isMamba
    ? "rgba(139, 92, 246, 0.25)"
    : "rgba(107, 114, 128, 0.2)";
  const gradientFrom = isMamba ? "#150d28" : "#0e111a";
  const gradientTo = isMamba ? "#0d0b12" : "#0a0c14";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-[20px]"
      style={{
        background: `linear-gradient(145deg, ${gradientFrom}, ${gradientTo})`,
        border: `1px solid ${accentBorder}`,
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-5 pb-4"
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex size-8 items-center justify-center rounded-lg"
            style={{
              background: accentBg,
              border: `1px solid ${accentBorder}`,
            }}
          >
            <span className="text-xs font-bold" style={{ color: accentColor }}>
              {name.split(" ")[1]?.charAt(0) ?? "T"}
            </span>
          </div>
          <div>
            <h3
              className="text-sm font-bold"
              style={{
                fontFamily: "var(--font-display)",
                color: "#f7f5f8",
              }}
            >
              {name}
            </h3>
            <p className="text-xs" style={{ color: "#6f6975" }}>
              {players.length} players
            </p>
          </div>
        </div>

        {/* View toggle */}
        <div
          className="flex overflow-hidden rounded-lg p-0.5"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          {(["list", "formation"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-all"
              style={{
                background: view === v ? accentBg : "transparent",
                color: view === v ? accentColor : "#6f6975",
                border:
                  view === v
                    ? `1px solid ${accentBorder}`
                    : "1px solid transparent",
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {view === "list" ? (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-1.5"
            >
              {players.map((player, i) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="flex items-center gap-3 rounded-xl p-2.5"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white ${playerColor(i)}`}
                  >
                    {player.initials.slice(0, 1)}
                  </div>
                  <span
                    className="flex-1 truncate text-sm font-medium"
                    style={{ color: "#f7f5f8" }}
                  >
                    {player.name}
                  </span>
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      background: `${POSITION_COLOR[player.position]}18`,
                      color: POSITION_COLOR[player.position],
                      border: `1px solid ${POSITION_COLOR[player.position]}30`,
                    }}
                  >
                    {POSITION_SHORT[player.position]}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="formation"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <FormationMiniPitch players={players} accentColor={accentColor} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer actions */}
      {isAdmin && (
        <div className="flex gap-2 p-4 pt-0">
          <button
            onClick={onShuffle}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[12px] py-2 text-xs font-medium transition-all hover:opacity-80"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#a8a3ad",
            }}
          >
            <Shuffle className="size-3.5" />
            Shuffle
          </button>
          <button
            onClick={onEdit}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[12px] py-2 text-xs font-medium transition-all hover:opacity-80"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#a8a3ad",
            }}
          >
            <Edit3 className="size-3.5" />
            Edit Lineup
          </button>
        </div>
      )}
    </motion.div>
  );
}

function FormationMiniPitch({
  players,
  accentColor,
}: {
  players: TeamPlayer[];
  accentColor: string;
}) {
  const groups: Record<Position, TeamPlayer[]> = {
    goalkeeper: [],
    defender: [],
    midfielder: [],
    forward: [],
    flexible: [],
  };
  players.forEach((p) => groups[p.position].push(p));

  const rows: { pos: Position; yPercent: number }[] = [
    { pos: "goalkeeper", yPercent: 85 },
    { pos: "defender", yPercent: 65 },
    { pos: "midfielder", yPercent: 42 },
    { pos: "forward", yPercent: 18 },
    { pos: "flexible", yPercent: 50 },
  ];

  return (
    <div
      className="relative mx-auto overflow-hidden rounded-xl"
      style={{
        width: "100%",
        height: "200px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Pitch markings */}
      <svg
        className="absolute inset-0 h-full w-full opacity-10"
        viewBox="0 0 200 200"
        preserveAspectRatio="none"
      >
        <rect
          x="10"
          y="10"
          width="180"
          height="180"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
        <line
          x1="10"
          y1="100"
          x2="190"
          y2="100"
          stroke="white"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="30"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="70"
          width="30"
          height="60"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
        <rect
          x="160"
          y="70"
          width="30"
          height="60"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
      </svg>

      {/* Players */}
      {rows.map(({ pos, yPercent }) => {
        const group = groups[pos];
        if (group.length === 0) return null;
        const xStep = 100 / (group.length + 1);
        return group.map((player, i) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 300 }}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
            style={{ left: `${xStep * (i + 1)}%`, top: `${yPercent}%` }}
          >
            <div
              className="flex size-6 items-center justify-center rounded-full text-[8px] font-bold text-white"
              style={{
                background: accentColor,
                boxShadow: `0 0 8px ${accentColor}60`,
              }}
            >
              {player.initials.slice(0, 1)}
            </div>
            <span
              className="text-[8px] font-medium whitespace-nowrap"
              style={{ color: "#a8a3ad" }}
            >
              {player.name.split(" ")[0]}
            </span>
          </motion.div>
        ));
      })}
    </div>
  );
}
