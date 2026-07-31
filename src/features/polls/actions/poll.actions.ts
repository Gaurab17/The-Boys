"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/errors/action-result";
import { AppError } from "@/lib/errors/app-error";
import { toActionError } from "@/lib/errors/to-action-result";
import { logger } from "@/lib/logger";
import { canCreateSession, canDeleteSession } from "@/lib/permissions";
import { requireActor } from "@/server/auth";
import {
  createPoll,
  deleteVote,
  getActivePollById,
  saveVote,
  softDeletePoll,
} from "@/server/repositories/poll.repository";
import type { Poll, Vote } from "@/types/database";

import {
  createPollSchema,
  deletePollSchema,
  removeVoteSchema,
  voteSchema,
} from "../schemas/poll.schemas";

export async function createPollAction(
  input: unknown,
): Promise<ActionResult<Poll>> {
  try {
    const values = createPollSchema.parse(input);
    const { client, profile } = await requireActor();
    if (!canCreateSession(profile.role)) {
      throw new AppError("FORBIDDEN", "Only organizers can create polls.");
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + values.expiresInHours);
    const poll = await createPoll(client, {
      title: values.title,
      description: values.description || null,
      created_by: profile.id,
      expires_at: expiresAt.toISOString(),
      futsal_date: values.futsalDate,
      start_time: values.startTime || null,
      venue: values.venue || null,
    });
    revalidatePath("/");
    return { success: true, data: poll };
  } catch (error) {
    logger.error("Create poll failed", error, { action: "poll.create" });
    return toActionError(error);
  }
}

export async function submitVoteAction(
  input: unknown,
): Promise<ActionResult<Vote>> {
  try {
    const values = voteSchema.parse(input);
    const { client, authUser, profile } = await requireActor();
    const poll = await getActivePollById(client, values.pollId);
    if (!poll) throw new AppError("NOT_FOUND", "This poll no longer exists.");
    if (!poll.is_active || poll.status !== "scheduled") {
      throw new AppError("CONFLICT", "Voting is closed for this poll.");
    }
    if (new Date(poll.expires_at) < new Date()) {
      throw new AppError("CONFLICT", "Voting has expired for this poll.");
    }

    const vote = await saveVote(client, {
      poll_id: poll.id,
      user_id: profile.id,
      position: values.position,
      user_name: profile.name,
      user_avatar:
        profile.avatar_url ?? authUser.user_metadata.avatar_url ?? null,
    });
    revalidatePath("/");
    return { success: true, data: vote };
  } catch (error) {
    logger.error("Vote submission failed", error, { action: "vote.save" });
    return toActionError(error);
  }
}

export async function removeVoteAction(
  input: unknown,
): Promise<ActionResult<{ pollId: string }>> {
  try {
    const { pollId } = removeVoteSchema.parse(input);
    const { client, profile } = await requireActor();
    const poll = await getActivePollById(client, pollId);
    if (!poll) throw new AppError("NOT_FOUND", "This poll no longer exists.");
    if (!poll.is_active || poll.status !== "scheduled") {
      throw new AppError("CONFLICT", "Voting is closed for this poll.");
    }
    if (new Date(poll.expires_at) < new Date()) {
      throw new AppError("CONFLICT", "Voting has expired for this poll.");
    }

    await deleteVote(client, pollId, profile.id);
    revalidatePath("/");
    return { success: true, data: { pollId } };
  } catch (error) {
    logger.error("Vote removal failed", error, { action: "vote.remove" });
    return toActionError(error);
  }
}

export async function deletePollAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const { pollId } = deletePollSchema.parse(input);
    const { client, profile } = await requireActor();
    if (!canDeleteSession(profile.role)) {
      throw new AppError("FORBIDDEN", "Only organizers can delete polls.");
    }
    const poll = await getActivePollById(client, pollId);
    if (!poll) throw new AppError("NOT_FOUND", "This poll no longer exists.");

    await softDeletePoll(client, pollId, profile.id);
    revalidatePath("/");
    return { success: true, data: { id: pollId } };
  } catch (error) {
    logger.error("Poll deletion failed", error, { action: "poll.delete" });
    return toActionError(error);
  }
}
