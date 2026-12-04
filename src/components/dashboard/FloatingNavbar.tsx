"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  UserCircle,
  Bell,
  Plus,
  X,
  Menu,
  ListChecks,
} from "lucide-react";

interface FloatingNavbarProps {
  userName: string;
  userInitials: string;
  isAdmin: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCreateSession: () => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "sessions", label: "Sessions", icon: CalendarDays },
  { id: "teams", label: "Teams", icon: Users },
  { id: "players", label: "Players", icon: UserCircle },
];

export function FloatingNavbar({
  userName,
  userInitials,
  isAdmin,
  activeTab,
  onTabChange,
  onCreateSession,
}: FloatingNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
        style={{ width: "calc(100% - 2rem)", maxWidth: "1320px" }}
      >
        <div
          className="flex items-center justify-between rounded-[18px] px-4 py-2.5 md:px-5"
          style={{
            background: "rgba(11, 10, 13, 0.82)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.09)",
            boxShadow:
              "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex size-8 items-center justify-center rounded-lg"
              style={{
                background: "linear-gradient(135deg, #5b21b6 0%, #8b5cf6 100%)",
                boxShadow: "0 2px 8px rgba(91,33,182,0.4)",
              }}
            >
              <span className="text-xs font-bold text-white">TB</span>
            </div>
            <span
              className="text-sm font-semibold text-[#f7f5f8]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The Boys
            </span>
          </div>

          {/* Desktop nav links */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className="relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm transition-colors"
                  style={{
                    color: isActive ? "#f7f5f8" : "#a8a3ad",
                    background: isActive
                      ? "rgba(91, 33, 182, 0.25)"
                      : "transparent",
                    border: isActive
                      ? "1px solid rgba(139, 92, 246, 0.35)"
                      : "1px solid transparent",
                  }}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute bottom-1 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full"
                      style={{ background: "#8b5cf6" }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/quick-teams"
                className="hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-white/[0.06] md:flex"
                style={{
                  color: "#f0d58a",
                  border: "1px solid rgba(214,173,69,0.35)",
                }}
              >
                <ListChecks className="size-3.5" />
                Quick Teams
              </Link>
            )}
            {isAdmin && (
              <button
                onClick={onCreateSession}
                className="hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-white transition-all hover:opacity-90 md:flex"
                style={{
                  background:
                    "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                  border: "1px solid rgba(139,92,246,0.4)",
                  boxShadow: "0 2px 12px rgba(91,33,182,0.3)",
                }}
              >
                <Plus className="size-3.5" />
                Create Session
              </button>
            )}

            <button
              className="flex size-8 items-center justify-center rounded-full transition-colors"
              style={{ color: "#a8a3ad" }}
            >
              <Bell className="size-4" />
            </button>

            <button
              className="flex size-8 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{
                background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                border: "1.5px solid rgba(139,92,246,0.5)",
              }}
              title={userName}
            >
              {userInitials}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-8 items-center justify-center rounded-full transition-colors md:hidden"
              style={{ color: "#a8a3ad" }}
            >
              {mobileMenuOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 rounded-2xl p-2"
              style={{
                background: "rgba(11, 10, 13, 0.95)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
              }}
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors"
                    style={{
                      color: isActive ? "#f7f5f8" : "#a8a3ad",
                      background: isActive
                        ? "rgba(91, 33, 182, 0.2)"
                        : "transparent",
                    }}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </button>
                );
              })}
              {isAdmin && (
                <Link
                  href="/quick-teams"
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold"
                  style={{
                    color: "#f0d58a",
                    background: "rgba(214,173,69,0.1)",
                  }}
                >
                  <ListChecks className="size-4" />
                  Quick Teams
                </Link>
              )}
              {isAdmin && (
                <button
                  onClick={() => {
                    onCreateSession();
                    setMobileMenuOpen(false);
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                  }}
                >
                  <Plus className="size-4" />
                  Create Session
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
