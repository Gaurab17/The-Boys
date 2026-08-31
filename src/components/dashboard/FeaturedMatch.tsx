"use client";

import { motion } from "framer-motion";
import { MapPin, Clock, ChevronRight, Users } from "lucide-react";
import type { MockPlayer } from "@/lib/mock-data";
import { PlayerAvatarGroup } from "./PlayerAvatarGroup";
import { SessionAdminMenu } from "./SessionAdminMenu";

interface FeaturedMatchProps {
  title: string;
  dayLabel: string;
  date: string;
  shortDate: string;
  time: string;
  venue: string;
  confirmedCount: number;
  totalSlots: number;
  votingClosesIn: string;
  confirmedPlayers: MockPlayer[];
  onConfirm: () => void;
  onChoosePosition: () => void;
  onDelete?: () => void;
}

export function FeaturedMatch({
  title,
  dayLabel,
  date,
  shortDate,
  time,
  venue,
  confirmedCount,
  totalSlots,
  votingClosesIn,
  confirmedPlayers,
  onConfirm,
  onChoosePosition,
  onDelete,
}: FeaturedMatchProps) {
  const progress = confirmedCount / totalSlots;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="relative overflow-hidden rounded-[20px]"
      style={{
        background:
          "linear-gradient(145deg, #0d0b12 0%, #150d28 40%, #1a0a3a 70%, #0d0b12 100%)",
        border: "1px solid rgba(139,92,246,0.2)",
        boxShadow:
          "0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      {/* Pitch line background */}
      <PitchLines />

      {/* Spotlight glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-48 w-96 -translate-x-1/2"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(91,33,182,0.25) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 p-6 md:p-8">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className="text-[10px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "#d6ad45" }}
            >
              The Next Game
            </p>
            <h2
              className="mt-1.5 text-2xl leading-tight font-bold text-[#f7f5f8] md:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title}
            </h2>
          </div>

          <div className="flex items-start gap-3">
            <div className="hidden text-right sm:block">
              <p
                className="text-4xl leading-none font-black tracking-tight"
                style={{
                  color: "rgba(255,255,255,0.12)",
                  fontFamily: "var(--font-display)",
                }}
              >
                {shortDate}
              </p>
            </div>
            {onDelete && <SessionAdminMenu onDelete={onDelete} />}
          </div>
        </div>

        {/* Meta row */}
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span
            className="flex items-center gap-1.5"
            style={{ color: "#a8a3ad" }}
          >
            <Clock className="size-3.5" style={{ color: "#8b5cf6" }} />
            {date} · {time}
          </span>
          <span
            className="flex items-center gap-1.5"
            style={{ color: "#a8a3ad" }}
          >
            <MapPin className="size-3.5" style={{ color: "#8b5cf6" }} />
            {venue}
          </span>
        </div>

        {/* Status badge + countdown */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase"
            style={{
              background: "rgba(214, 173, 69, 0.12)",
              border: "1px solid rgba(214, 173, 69, 0.35)",
              color: "#d6ad45",
            }}
          >
            Voting Open
          </span>
          <span className="text-sm" style={{ color: "#6f6975" }}>
            Closes in <span style={{ color: "#a8a3ad" }}>{votingClosesIn}</span>
          </span>
        </div>

        {/* Attendance progress */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span
              className="flex items-center gap-1.5 text-sm"
              style={{ color: "#a8a3ad" }}
            >
              <Users className="size-3.5" />
              {confirmedCount} of {totalSlots} players confirmed
            </span>
            <span
              className="text-sm font-semibold"
              style={{ color: "#f7f5f8" }}
            >
              {Math.round(progress * 100)}%
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.4,
              }}
              style={{
                background: "linear-gradient(90deg, #5b21b6, #8b5cf6, #b79cff)",
              }}
            />
          </div>
        </div>

        {/* Player avatar group */}
        <div className="mt-4">
          <PlayerAvatarGroup players={confirmedPlayers} max={8} size="sm" />
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onConfirm}
            className="flex items-center gap-2 rounded-[14px] px-6 py-3 text-sm font-semibold text-white"
            style={{
              background: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
              border: "1px solid rgba(139,92,246,0.5)",
              boxShadow:
                "0 4px 20px rgba(91,33,182,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
            }}
          >
            Confirm Attendance
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onChoosePosition}
            className="flex items-center gap-2 rounded-[14px] px-5 py-3 text-sm font-medium"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#a8a3ad",
            }}
          >
            Choose Position
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-1.5 rounded-[14px] px-4 py-3 text-sm"
            style={{ color: "#6f6975" }}
          >
            View Details
            <ChevronRight className="size-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function PitchLines() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 600 320"
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity: 0.07 }}
    >
      {/* Outer rectangle */}
      <rect
        x="30"
        y="20"
        width="540"
        height="280"
        rx="4"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Centre line */}
      <line
        x1="300"
        y1="20"
        x2="300"
        y2="300"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Centre circle */}
      <circle
        cx="300"
        cy="160"
        r="55"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Centre dot */}
      <circle cx="300" cy="160" r="3" fill="white" />
      {/* Left penalty area */}
      <rect
        x="30"
        y="95"
        width="85"
        height="130"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Right penalty area */}
      <rect
        x="485"
        y="95"
        width="85"
        height="130"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Left goal area */}
      <rect
        x="30"
        y="125"
        width="40"
        height="70"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
      {/* Right goal area */}
      <rect
        x="530"
        y="125"
        width="40"
        height="70"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
      />
    </svg>
  );
}
