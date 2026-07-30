import "server-only";

import { AppError } from "@/lib/errors/app-error";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/server/repositories/user.repository";

export async function requireActor() {
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) {
    throw new AppError("UNAUTHORIZED", "Sign in to continue.", error);
  }

  const profile = await getUserProfile(client, data.user.id);
  if (!profile)
    throw new AppError("FORBIDDEN", "Your player profile is unavailable.");

  return { client, authUser: data.user, profile };
}
