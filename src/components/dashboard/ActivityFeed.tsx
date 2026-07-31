"use client";

import { motion } from "framer-motion";
import { playerColor } from "@/lib/mock-data";

interface ActivityItem {
  id: string;
  player: string;
  initials: string;
  action: string;
  time: string;
  type: "confirmed" | "position" | "maybe" | "system";
}

interface ActivityFeedProps {
  items: ActivityItem[];
}

const TYPE_COLOR: Record<ActivityItem["type"], string> = {
  confirmed: "#78c69b",
  position: "#8b5cf6",
  maybe: "#d6ad45",
  system: "#6f6975",
};

export function ActivityFeed({ items }: ActivityFeedProps) {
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
        Recent Activity
      </p>

      <div className="relative space-y-3">
        {/* Connecting line */}
        <div
          className="absolute top-4 bottom-4 left-[13px] w-px"
          style={{ background: "rgba(255,255,255,0.05)" }}
        />

        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: i * 0.06,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex items-start gap-3"
          >
            {/* Avatar / system dot */}
            {item.type === "system" ? (
              <div
                className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-[8px] font-bold"
                style={{
                  background: "rgba(111,105,117,0.15)",
                  border: "1px solid rgba(111,105,117,0.3)",
                  color: "#6f6975",
                }}
              >
                ⚡
              </div>
            ) : (
              <div
                className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white ${playerColor(i)}`}
              >
                {item.initials.slice(0, 1)}
              </div>
            )}

            {/* Text */}
            <div className="min-w-0 flex-1 pt-0.5">
              <p
                className="text-xs leading-relaxed"
                style={{ color: "#a8a3ad" }}
              >
                <span style={{ color: TYPE_COLOR[item.type] }}>
                  {item.type === "system" ? "System" : item.player}
                </span>{" "}
                {item.action}
              </p>
            </div>

            {/* Time */}
            <span
              className="shrink-0 pt-0.5 text-[10px]"
              style={{ color: "#6f6975" }}
            >
              {item.time}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
