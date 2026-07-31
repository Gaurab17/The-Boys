"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, HelpCircle, X } from "lucide-react";

type AttendanceOption = "in" | "maybe" | "out";

const OPTIONS: {
  id: AttendanceOption;
  label: string;
  icon: typeof Check;
  activeColor: string;
  activeBg: string;
  activeBorder: string;
}[] = [
  {
    id: "in",
    label: "I'm In",
    icon: Check,
    activeColor: "#78c69b",
    activeBg: "rgba(120, 198, 155, 0.12)",
    activeBorder: "rgba(120, 198, 155, 0.35)",
  },
  {
    id: "maybe",
    label: "Maybe",
    icon: HelpCircle,
    activeColor: "#d6ad45",
    activeBg: "rgba(214, 173, 69, 0.12)",
    activeBorder: "rgba(214, 173, 69, 0.35)",
  },
  {
    id: "out",
    label: "Can't Play",
    icon: X,
    activeColor: "#ef6a76",
    activeBg: "rgba(239, 106, 118, 0.12)",
    activeBorder: "rgba(239, 106, 118, 0.35)",
  },
];

interface AttendanceSelectorProps {
  value: AttendanceOption | null;
  onChange: (value: AttendanceOption) => void;
}

export function AttendanceSelector({
  value,
  onChange,
}: AttendanceSelectorProps) {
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
        Your Attendance
      </p>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isActive = value === opt.id;
          return (
            <motion.button
              key={opt.id}
              onClick={() => onChange(opt.id)}
              whileTap={{ scale: 0.96 }}
              className="relative flex flex-col items-center gap-1.5 overflow-hidden rounded-[14px] py-3 text-center transition-all"
              style={{
                background: isActive ? opt.activeBg : "rgba(255,255,255,0.03)",
                border: isActive
                  ? `1px solid ${opt.activeBorder}`
                  : "1px solid rgba(255,255,255,0.06)",
                color: isActive ? opt.activeColor : "#6f6975",
                boxShadow: isActive ? `0 0 20px ${opt.activeBg}` : "none",
              }}
            >
              <AnimatePresence mode="wait">
                {isActive ? (
                  <motion.div
                    key="active"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <Icon className="size-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Icon className="size-5" />
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="text-xs font-medium">{opt.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
