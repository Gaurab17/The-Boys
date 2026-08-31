"use client";

import { motion } from "framer-motion";
import { MapPin, Clock, ChevronRight, Users } from "lucide-react";
import type { SessionStatus } from "@/lib/mock-data";
import { SessionAdminMenu } from "./SessionAdminMenu";

interface SessionEntry {
  id: string;
  title: string;
  dayNumber: string;
  month: string;
  time: string;
  venue: string;
  confirmedCount: number;
  totalSlots: number;
  status: SessionStatus;
  group: "today" | "this_week" | "later";
}

interface UpcomingTimelineProps {
  sessions: SessionEntry[];
  canDelete?: boolean;
  onDeleteSession?: (sessionId: string) => void;
}

const STATUS_LABEL: Record<SessionStatus, string> = {
  voting_open: "Voting Open",
  upcoming: "Upcoming",
  teams_set: "Teams Set",
  completed: "Completed",
};

const STATUS_STYLE: Record<
  SessionStatus,
  { color: string; bg: string; border: string }
> = {
  voting_open: {
    color: "#d6ad45",
    bg: "rgba(214,173,69,0.1)",
    border: "rgba(214,173,69,0.3)",
  },
  upcoming: {
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.1)",
    border: "rgba(139,92,246,0.25)",
  },
  teams_set: {
    color: "#78c69b",
    bg: "rgba(120,198,155,0.1)",
    border: "rgba(120,198,155,0.25)",
  },
  completed: {
    color: "#6f6975",
    bg: "rgba(111,105,117,0.1)",
    border: "rgba(111,105,117,0.2)",
  },
};

const GROUP_LABELS: Record<string, string> = {
  today: "Today",
  this_week: "This Week",
  later: "Later",
};

export function UpcomingTimeline({
  sessions,
  canDelete = false,
  onDeleteSession,
}: UpcomingTimelineProps) {
  const groups: Record<string, SessionEntry[]> = {};
  for (const s of sessions) {
    if (!groups[s.group]) groups[s.group] = [];
    groups[s.group]!.push(s);
  }

  return (
    <div
      className="rounded-[20px] p-5"
      style={{
        background: "#111014",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <p
        className="mb-5 text-[10px] font-bold tracking-[0.14em] uppercase"
        style={{ color: "#6f6975" }}
      >
        Upcoming Sessions
      </p>

      {sessions.length === 0 && (
        <div className="flex flex-col items-center py-8 text-center">
          <p className="text-2xl">📅</p>
          <p className="mt-3 text-sm font-medium" style={{ color: "#a8a3ad" }}>
            No upcoming sessions
          </p>
          <p className="mt-1 text-xs" style={{ color: "#6f6975" }}>
            Sessions will appear here once created.
          </p>
        </div>
      )}

      <div className="space-y-6">
        {Object.entries(groups).map(([group, entries], gi) => (
          <div key={group}>
            <p
              className="mb-2.5 text-xs font-semibold"
              style={{ color: "#a8a3ad" }}
            >
              {GROUP_LABELS[group] ?? group}
            </p>
            <div className="space-y-2">
              {entries.map((session, i) => {
                const style = STATUS_STYLE[session.status];
                return (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: gi * 0.1 + i * 0.06,
                      duration: 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex cursor-pointer items-center gap-4 rounded-[14px] p-3 transition-all"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        "rgba(255,255,255,0.045)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        "rgba(255,255,255,0.02)";
                    }}
                  >
                    {/* Date block */}
                    <div
                      className="flex w-10 shrink-0 flex-col items-center rounded-xl py-2"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                      }}
                    >
                      <span
                        className="text-lg leading-none font-black"
                        style={{
                          fontFamily: "var(--font-display)",
                          color: "#f7f5f8",
                        }}
                      >
                        {session.dayNumber}
                      </span>
                      <span
                        className="text-[9px] font-semibold tracking-wider uppercase"
                        style={{ color: "#6f6975" }}
                      >
                        {session.month}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-semibold"
                        style={{ color: "#f7f5f8" }}
                      >
                        {session.title}
                      </p>
                      <div
                        className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs"
                        style={{ color: "#6f6975" }}
                      >
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {session.time}
                        </span>
                        <span className="hidden items-center gap-1 sm:flex">
                          <MapPin className="size-3" />
                          {session.venue}
                        </span>
                      </div>
                    </div>

                    {/* Right side */}
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          color: style.color,
                          background: style.bg,
                          border: `1px solid ${style.border}`,
                        }}
                      >
                        {STATUS_LABEL[session.status]}
                      </span>
                      <span
                        className="flex items-center gap-1 text-xs"
                        style={{ color: "#6f6975" }}
                      >
                        <Users className="size-3" />
                        {session.confirmedCount}/{session.totalSlots}
                      </span>
                    </div>

                    {canDelete && onDeleteSession ? (
                      <SessionAdminMenu
                        onDelete={() => onDeleteSession(session.id)}
                      />
                    ) : (
                      <ChevronRight
                        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                        style={{ color: "#6f6975" }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
