"use client";

import { motion } from "framer-motion";

interface MatchReadinessProps {
  confirmedCount: number;
  totalSlots: number;
  voteCount: number;
  teamsGenerated: boolean;
}

export function MatchReadiness({
  confirmedCount,
  totalSlots,
  voteCount,
  teamsGenerated,
}: MatchReadinessProps) {
  const spotsRemaining = totalSlots - confirmedCount;
  const progress = confirmedCount / totalSlots;

  return (
    <div
      className="rounded-[18px] p-4"
      style={{
        background: "#111014",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <p
        className="mb-4 text-[10px] font-bold tracking-[0.14em] uppercase"
        style={{ color: "#6f6975" }}
      >
        Match Readiness
      </p>

      {/* Circular progress */}
      <div className="mb-5 flex items-center justify-center">
        <div className="relative">
          <svg className="size-24 -rotate-90" viewBox="0 0 96 96">
            {/* Track */}
            <circle
              cx="48"
              cy="48"
              r="40"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="6"
            />
            {/* Progress */}
            <motion.circle
              cx="48"
              cy="48"
              r="40"
              fill="none"
              stroke="url(#progressGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              initial={{ strokeDashoffset: 251.3 }}
              animate={{
                strokeDashoffset: 251.3 * (1 - progress),
              }}
              style={{ strokeDasharray: 251.3 }}
              transition={{
                duration: 1.4,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.3,
              }}
            />
            <defs>
              <linearGradient
                id="progressGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#5b21b6" />
                <stop offset="100%" stopColor="#b79cff" />
              </linearGradient>
            </defs>
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-xl leading-none font-black"
              style={{ fontFamily: "var(--font-display)", color: "#f7f5f8" }}
            >
              {confirmedCount}
            </span>
            <span className="text-[10px]" style={{ color: "#6f6975" }}>
              of {totalSlots}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2.5">
        <StatRow
          label="Confirmed"
          value={`${confirmedCount}/${totalSlots}`}
          color="#78c69b"
        />
        <StatRow
          label="Position Votes"
          value={String(voteCount)}
          color="#b79cff"
        />
        <StatRow
          label="Spots Remaining"
          value={String(spotsRemaining)}
          color={spotsRemaining > 4 ? "#ef6a76" : "#d6ad45"}
        />
        <StatRow
          label="Teams"
          value={teamsGenerated ? "Ready" : "Not generated"}
          color={teamsGenerated ? "#78c69b" : "#6f6975"}
        />
      </div>
    </div>
  );
}

function StatRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs" style={{ color: "#6f6975" }}>
        {label}
      </span>
      <span className="text-sm font-semibold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
