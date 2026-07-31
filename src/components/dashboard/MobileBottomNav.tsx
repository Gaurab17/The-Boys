"use client";

import { motion } from "framer-motion";
import { LayoutDashboard, CalendarDays, Users, UserCircle } from "lucide-react";

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "sessions", label: "Sessions", icon: CalendarDays },
  { id: "teams", label: "Teams", icon: Users },
  { id: "players", label: "Players", icon: UserCircle },
];

export function MobileBottomNav({
  activeTab,
  onTabChange,
}: MobileBottomNavProps) {
  return (
    <nav
      className="fixed right-0 bottom-0 left-0 z-50 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div
        className="flex items-center justify-around px-2 py-2"
        style={{
          background: "rgba(11, 10, 13, 0.95)",
          backdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="flex min-w-[44px] flex-col items-center gap-1 rounded-xl px-3 py-2"
              style={{
                color: isActive ? "#8b5cf6" : "#6f6975",
              }}
            >
              <div className="relative">
                <Icon className="size-5" />
                {isActive && (
                  <motion.div
                    layoutId="mobile-indicator"
                    className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full"
                    style={{ background: "#8b5cf6" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
