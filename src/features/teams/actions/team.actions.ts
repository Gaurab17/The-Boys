"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { ActionResult } from "@/lib/errors/action-result";
import { AppError } from "@/lib/errors/app-error";
import { toActionError } from "@/lib/errors/to-action-result";
import { logger } from "@/lib/logger";
import { canManageTeams } from "@/lib/permissions";
import { requireActor } from "@/server/auth";
import { replaceTeams } from "@/server/repositories/team.repository";
import type { Team } from "@/types/database";

const saveTeamsSchema = z.object({
  pollId: z.uuid(),
  teams: z
    .array(
      z.object({
        name: z.string().min(1).max(50),
        playerIds: z.array(z.uuid()).max(20),
      }),
    )
    .max(20),
});

export async function saveTeamsAction(
  input: unknown,
): Promise<ActionResult<Team[]>> {
  try {
    const values = saveTeamsSchema.parse(input);
    const { client, profile } = await requireActor();
    if (!canManageTeams(profile.role)) {
      throw new AppError("FORBIDDEN", "Only organizers can manage teams.");
    }
    const teams = await replaceTeams(client, values.pollId, values.teams);
    revalidatePath("/");
    return { success: true, data: teams };
  } catch (error) {
    logger.error("Team update failed", error, { action: "team.save" });
    return toActionError(error);
  }
}
