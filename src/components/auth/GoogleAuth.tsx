"use client";

import { useState } from "react";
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
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-sm"
    >
      {/* Brand mark */}
      <div className="mb-8 text-center">
        <div
          className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl"
          style={{
            background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
            boxShadow: "0 8px 24px rgba(91,33,182,0.4)",
          }}
        >
          <span className="text-2xl font-black text-white">TB</span>
        </div>
        <h1
          className="text-2xl font-black text-[#f7f5f8]"
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.02em",
          }}
        >
          The Boys
        </h1>
        <p className="mt-1 text-sm text-[#6f6975]">Futsal Team Management</p>
      </div>

      {/* Card */}
      <div
        className="overflow-hidden rounded-[22px] p-6"
        style={{
          background: "#111014",
          border: "1px solid rgba(255,255,255,0.09)",
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        <p
          className="mb-1 text-center text-xs font-bold tracking-[0.14em] uppercase"
          style={{ color: "#6f6975" }}
        >
          Welcome
        </p>
        <h2
          className="mb-1 text-center text-lg font-bold text-[#f7f5f8]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Sign in to continue
        </h2>
        <p className="mb-6 text-center text-sm text-[#6f6975]">
          Confirm attendance and manage your team
        </p>

        <motion.button
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-[14px] py-3.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60"
          style={{
            background: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
            border: "1px solid rgba(139,92,246,0.4)",
            boxShadow: "0 4px 20px rgba(91,33,182,0.3)",
          }}
        >
          {loading ? (
            <>
              <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Signing in...
            </>
          ) : (
            <>
              <svg className="size-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </>
          )}
        </motion.button>

        {error && (
          <p
            className="mt-4 rounded-xl px-3 py-2.5 text-center text-xs"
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
    </motion.div>
  );
}
