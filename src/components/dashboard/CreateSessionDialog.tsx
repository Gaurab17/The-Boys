"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CalendarDays, Clock, MapPin, FileText, Timer } from "lucide-react";
import { createPollAction } from "@/features/polls/actions/poll.actions";
import type { Poll } from "@/types/database";

interface CreateSessionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (poll: Poll) => void;
}

export function CreateSessionDialog({
  isOpen,
  onClose,
  onCreated,
}: CreateSessionDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState("24");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!title.trim() || !date) {
      setError("Title and date are required.");
      return;
    }
    setPending(true);
    setError("");
    const result = await createPollAction({
      title: title.trim(),
      description: description.trim(),
      futsalDate: date,
      startTime: time || "",
      venue: venue.trim(),
      expiresInHours: Number(hours) || 24,
    });
    setPending(false);
    if (result.success) {
      onCreated?.(result.data);
      setTitle("");
      setDate("");
      setTime("");
      setVenue("");
      setDescription("");
      setHours("24");
      setError("");
      onClose();
    } else {
      setError(result.error.message);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    color: "#f7f5f8",
    outline: "none",
    width: "100%",
    padding: "10px 14px",
    fontSize: "14px",
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: "600",
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    color: "#6f6975",
    marginBottom: "6px",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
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

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed top-1/2 left-1/2 z-[61] w-full max-w-lg -translate-x-1/2 -translate-y-1/2"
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
              {/* Header */}
              <div
                className="flex items-center justify-between px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div>
                  <p
                    className="text-[10px] font-bold tracking-[0.14em] uppercase"
                    style={{ color: "#8b5cf6" }}
                  >
                    New Session
                  </p>
                  <h2
                    className="mt-0.5 text-lg font-bold"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "#f7f5f8",
                    }}
                  >
                    Create Session
                  </h2>
                </div>
                <button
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

              {/* Form */}
              <div className="space-y-4 p-6">
                <div>
                  <label style={labelStyle}>Session Title</label>
                  <input
                    style={inputStyle}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Friday Futsal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label style={labelStyle}>
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3" />
                        Date
                      </span>
                    </label>
                    <input
                      type="date"
                      style={inputStyle}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        Start Time
                      </span>
                    </label>
                    <input
                      type="time"
                      style={inputStyle}
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      Venue
                    </span>
                  </label>
                  <input
                    style={inputStyle}
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Velocity Futsal Arena"
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    <span className="flex items-center gap-1">
                      <FileText className="size-3" />
                      Details
                    </span>
                  </label>
                  <textarea
                    style={{ ...inputStyle, resize: "none" }}
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Any notes for this session..."
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    <span className="flex items-center gap-1">
                      <Timer className="size-3" />
                      Voting window (hours)
                    </span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="168"
                    style={inputStyle}
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex gap-3 px-6 pb-6">
                {error && (
                  <p
                    className="w-full rounded-xl px-3 py-2 text-center text-xs"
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
                  onClick={handleSubmit}
                  disabled={pending}
                  className="flex-1 rounded-[14px] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{
                    background:
                      "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                    border: "1px solid rgba(139,92,246,0.4)",
                    boxShadow: "0 4px 20px rgba(91,33,182,0.3)",
                  }}
                >
                  {pending ? "Creating..." : "Create Session"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
