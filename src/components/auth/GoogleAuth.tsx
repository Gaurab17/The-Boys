"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

import { createClient } from "@/lib/supabase/client";

export function GoogleAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="grid min-h-[min(720px,calc(100dvh-2.5rem))] w-full max-w-6xl overflow-hidden rounded-[28px] lg:grid-cols-2"
        style={{
          background: "#0b0a0d",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
        }}
      >
        <div className="flex flex-col justify-center px-8 py-12 sm:px-14 lg:order-1 lg:px-16">
          <div className="mb-10 flex items-center gap-2.5">
            <div
              className="flex size-9 items-center justify-center rounded-lg"
              style={{
                background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
              }}
            >
              <span className="text-xs font-bold text-white">TB</span>
            </div>
            <span
              className="text-sm font-semibold text-text-primary"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The Boys
            </span>
          </div>

          <h1
            className="max-w-sm text-3xl leading-tight font-semibold tracking-tight text-text-primary sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Organize sessions and fair futsal teams
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
            Sign in to confirm attendance, pick a position, and generate squads.
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="mt-10 flex w-full max-w-sm items-center justify-center gap-2.5 rounded-full py-3.5 text-sm font-semibold disabled:opacity-50"
            style={{
              background: "#f7f5f8",
              color: "#0b0a0d",
            }}
          >
            {loading ? (
              <span
                className="size-4 animate-spin rounded-full border-2 border-t-transparent"
                style={{
                  borderColor: "#0b0a0d",
                  borderTopColor: "transparent",
                }}
              />
            ) : (
              <GoogleMark />
            )}
            {loading ? "Signing in…" : "Continue with Google"}
          </button>

          {error && (
            <p role="alert" className="mt-4 max-w-sm text-sm text-danger-mamba">
              {error}
            </p>
          )}

          <p className="mt-8 max-w-sm text-xs leading-relaxed text-text-muted">
            Private squad access. Organizers run sessions; players vote
            positions.
          </p>
        </div>

        <div className="relative order-first h-52 sm:h-64 lg:order-last lg:h-auto lg:min-h-full">
          <Image
            src="/login-futsal.jpg"
            alt="Indoor futsal court"
            fill
            priority
            className="object-cover"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #0b0a0d 0%, transparent 18%), linear-gradient(180deg, transparent 70%, rgba(11,10,13,0.45) 100%)",
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
