import "server-only";

import type { UserProfile } from "@/types/database";

/**
 * Local-only login bypass. Active only under `next dev` AND when
 * DEV_SKIP_AUTH=true, so it can never turn on in a production build.
 * Server actions still require a real session.
 */
export function getDevBypassUser(): UserProfile | null {
  if (process.env.NODE_ENV !== "development") return null;
  if (process.env.DEV_SKIP_AUTH !== "true") return null;

  const now = new Date().toISOString();
  return {
    id: "00000000-0000-4000-8000-000000000000",
    email: "dev@localhost",
    name: "Local Admin",
    position: "midfielder",
    avatar_url: null,
    role: "ADMIN",
    created_at: now,
    updated_at: now,
  };
}
