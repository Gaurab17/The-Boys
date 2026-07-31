"use client";

import { motion } from "framer-motion";
import type { MockPlayer } from "@/lib/mock-data";

// Inline gradient stops — avoids dynamic Tailwind class detection issues
const AVATAR_GRADIENTS = [
  ["#7c3aed", "#6d28d9"],
  ["#2563eb", "#4338ca"],
  ["#059669", "#0f766e"],
  ["#d97706", "#ea580c"],
  ["#e11d48", "#db2777"],
  ["#0284c7", "#0891b2"],
  ["#c026d3", "#9333ea"],
  ["#65a30d", "#16a34a"],
] as const;

function avatarGradient(index: number): string {
  const [from, to] = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length]!;
  return `linear-gradient(135deg, ${from} 0%, ${to} 100%)`;
}

interface PlayerAvatarGroupProps {
  players: MockPlayer[];
  max?: number;
  size?: "xs" | "sm" | "md";
}

export function PlayerAvatarGroup({
  players,
  max = 6,
  size = "sm",
}: PlayerAvatarGroupProps) {
  const shown = players.slice(0, max);
  const remaining = players.length - shown.length;

  const sizePx = { xs: 24, sm: 32, md: 40 };
  const fontSize = { xs: "9px", sm: "10px", md: "12px" };
  const overlap = { xs: -8, sm: -10, md: -12 };

  const px = sizePx[size];
  const fs = fontSize[size];
  const ml = overlap[size];

  return (
    <div className="flex items-center">
      {shown.map((player, i) => (
        <motion.div
          key={player.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.05 * i, duration: 0.3 }}
          title={player.name}
          style={{
            width: px,
            height: px,
            marginLeft: i > 0 ? ml : 0,
            zIndex: shown.length - i,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9999px",
            background: avatarGradient(i),
            boxShadow: "0 0 0 2px rgba(11, 10, 13, 0.9)",
            fontSize: fs,
            fontWeight: 700,
            color: "#fff",
          }}
        >
          {(player.initials || "?").slice(0, 1).toUpperCase()}
        </motion.div>
      ))}
      {remaining > 0 && (
        <div
          style={{
            width: px,
            height: px,
            marginLeft: ml,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9999px",
            fontSize: fs,
            fontWeight: 600,
            background: "rgba(255,255,255,0.08)",
            border: "2px solid rgba(11, 10, 13, 0.9)",
            color: "#a8a3ad",
          }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
