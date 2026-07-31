"use client";

import { motion } from "framer-motion";
import type { Position } from "@/lib/mock-data";

const POSITIONS: {
  id: Position;
  label: string;
  icon: string;
  shortLabel: string;
}[] = [
  { id: "goalkeeper", label: "Goalkeeper", shortLabel: "GK", icon: "🧤" },
  { id: "defender", label: "Defender", shortLabel: "DEF", icon: "🛡️" },
  { id: "midfielder", label: "Midfielder", shortLabel: "MID", icon: "⚡" },
  { id: "forward", label: "Forward", shortLabel: "FWD", icon: "🎯" },
  { id: "flexible", label: "Flexible", shortLabel: "FLX", icon: "🔄" },
];

interface PositionPickerProps {
  value: Position | null;
  onChange: (position: Position) => void;
  positionCounts: Record<Position, number>;
  disabled?: boolean;
}

export function PositionPicker({
  value,
  onChange,
  positionCounts,
  disabled = false,
}: PositionPickerProps) {
  return (
    <div
      className="rounded-[18px] p-4"
      style={{
        background: "#111014",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <p
        className="mb-3 text-[10px] font-bold tracking-[0.14em] uppercase"
        style={{ color: "#6f6975" }}
      >
        Position Preference
      </p>
      <div className="grid grid-cols-5 gap-1.5">
        {POSITIONS.map((pos) => {
          const isActive = value === pos.id;
          const count = positionCounts[pos.id];
          return (
            <motion.button
              key={pos.id}
              onClick={() => !disabled && onChange(pos.id)}
              whileTap={disabled ? undefined : { scale: 0.95 }}
              className="flex flex-col items-center gap-1 rounded-xl p-2.5 text-center transition-all"
              style={{
                background: isActive
                  ? "rgba(91, 33, 182, 0.2)"
                  : "rgba(255,255,255,0.03)",
                border: isActive
                  ? "1px solid rgba(139, 92, 246, 0.45)"
                  : "1px solid rgba(255,255,255,0.06)",
                color: isActive ? "#b79cff" : "#6f6975",
                opacity: disabled ? 0.5 : 1,
                cursor: disabled ? "default" : "pointer",
              }}
            >
              <span className="text-base leading-none">{pos.icon}</span>
              <span className="text-[10px] font-semibold tracking-wide">
                {pos.shortLabel}
              </span>
              <span
                className="text-[9px]"
                style={{ color: isActive ? "#8b5cf6" : "#6f6975" }}
              >
                {count}
              </span>
            </motion.button>
          );
        })}
      </div>
      {value && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-xs"
          style={{ color: "#8b5cf6" }}
        >
          ✓ {POSITIONS.find((p) => p.id === value)?.label} selected
        </motion.p>
      )}
    </div>
  );
}
