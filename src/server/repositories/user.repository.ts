import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { AppError } from "@/lib/errors/app-error";
import type { Database, UserProfile } from "@/types/database";

type Client = SupabaseClient<Database>;

// Full columns including `role` (added in migration)
const profileColumns =
  "id,email,name,position,avatar_url,role,created_at,updated_at";
// Pre-migration columns — only the four columns confirmed in the original schema
const legacyProfileColumns = "id,email,name,position,created_at,updated_at";

const defaultRole = "USER" as const;

export async function getUserProfile(
  client: Client,
  userId: string,
): Promise<UserProfile | null> {
  const { data, error } = await client
    .from("users")
    .select(profileColumns)
    .eq("id", userId)
    .maybeSingle();

  if (!error) return data;

  // Migration not yet applied — retry without `role`
  const { data: legacyData, error: legacyError } = await client
    .from("users")
    .select(legacyProfileColumns)
    .eq("id", userId)
    .maybeSingle();

  if (legacyError)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to load your profile.",
      legacyError,
    );

  return legacyData
    ? { ...legacyData, avatar_url: null, role: defaultRole }
    : null;
}

export async function getUserProfiles(client: Client): Promise<UserProfile[]> {
  const { data, error } = await client.from("users").select(profileColumns);

  if (!error) return data;

  // Migration not yet applied — retry without `role`
  const { data: legacyData, error: legacyError } = await client
    .from("users")
    .select(legacyProfileColumns);

  if (legacyError)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to load players.",
      legacyError,
    );

  return legacyData.map((u) => ({ ...u, avatar_url: null, role: defaultRole }));
}

export async function updateUserProfile(
  client: Client,
  userId: string,
  values: Pick<UserProfile, "name" | "position">,
) {
  const { data, error } = await client
    .from("users")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select(profileColumns)
    .single();

  if (error)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to update your profile.",
      error,
    );
  return data;
}
