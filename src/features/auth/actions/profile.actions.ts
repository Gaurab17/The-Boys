"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/errors/action-result";
import { toActionError } from "@/lib/errors/to-action-result";
import { logger } from "@/lib/logger";
import { requireActor } from "@/server/auth";
import { updateUserProfile } from "@/server/repositories/user.repository";
import { PLAYER_POSITIONS, type UserProfile } from "@/types/database";

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  position: z.enum(PLAYER_POSITIONS),
});

export async function getProfileAction(): Promise<ActionResult<UserProfile>> {
  try {
    const { profile } = await requireActor();
    return { success: true, data: profile };
  } catch (error) {
    logger.error("Profile load failed", error, { action: "profile.load" });
    return toActionError(error);
  }
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<UserProfile>> {
  try {
    const values = updateProfileSchema.parse(input);
    const { client, profile } = await requireActor();
    const updatedProfile = await updateUserProfile(client, profile.id, values);
    return { success: true, data: updatedProfile };
  } catch (error) {
    logger.error("Profile update failed", error, { action: "profile.update" });
    return toActionError(error);
  }
}
