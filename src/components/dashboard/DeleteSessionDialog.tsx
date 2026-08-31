"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

import { deletePollAction } from "@/features/polls/actions/poll.actions";
import type { Poll } from "@/types/database";

interface DeleteSessionDialogProps {
  poll: Poll | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleted?: (pollId: string) => void;
}

export function DeleteSessionDialog({
  poll,
  isOpen,
  onClose,
  onDeleted,
}: DeleteSessionDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (!poll) return;
    setPending(true);
    setError("");
    const result = await deletePollAction({ pollId: poll.id });
    setPending(false);
    if (result.success) {
      onDeleted?.(result.data.id);
      setError("");
      onClose();
    } else {
      setError(result.error.message);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && poll && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60]"
            style={{
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(8px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed top-1/2 left-1/2 z-[61] w-full max-w-md -translate-x-1/2 -translate-y-1/2"
            style={{ padding: "0 16px" }}
          >
            <div
              className="overflow-hidden rounded-[22px]"
              style={{
                background: "#0b0a0d",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow:
                  "0 24px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              <div
                className="flex items-center justify-between px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div>
                  <p
                    className="text-[10px] font-bold tracking-[0.14em] uppercase"
                    style={{ color: "#ef6a76" }}
                  >
                    Admin
                  </p>
                  <h2
                    className="mt-0.5 text-lg font-bold"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "#f7f5f8",
                    }}
                  >
                    Delete session?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex size-8 items-center justify-center rounded-full transition-colors"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    color: "#a8a3ad",
                  }}
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-3 px-6 py-5">
                <p className="text-sm" style={{ color: "#a8a3ad" }}>
                  <span className="font-semibold" style={{ color: "#f7f5f8" }}>
                    {poll.title}
                  </span>{" "}
                  will be removed for everyone. This cannot be undone from the
                  app.
                </p>
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl px-3 py-2 text-sm"
                    style={{
                      background: "rgba(239,106,118,0.1)",
                      border: "1px solid rgba(239,106,118,0.25)",
                      color: "#ef6a76",
                    }}
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="flex gap-3 px-6 pb-6">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={pending}
                  className="flex-1 rounded-[14px] py-3 text-sm font-medium transition-colors disabled:opacity-50"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    color: "#a8a3ad",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={pending}
                  className="flex-1 rounded-[14px] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{
                    background:
                      "linear-gradient(135deg, #9f1239 0%, #e11d48 100%)",
                    border: "1px solid rgba(239,106,118,0.4)",
                    boxShadow: "0 4px 20px rgba(225,29,72,0.25)",
                  }}
                >
                  {pending ? "Deleting..." : "Delete session"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
