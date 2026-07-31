import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { AppError } from "@/lib/errors/app-error";
import type { Database, Poll, Vote } from "@/types/database";

type Client = SupabaseClient<Database>;

const pollColumns =
  "id,title,description,created_by,is_active,created_at,updated_at,expires_at,futsal_date,start_time,venue,status,deleted_at,deleted_by";
const preMigrationColumns =
  "id,title,description,created_by,is_active,created_at,updated_at,expires_at";
const voteColumns =
  "id,poll_id,user_id,position,user_name,user_avatar,created_at";

export async function getActivePolls(client: Client): Promise<Poll[]> {
  const { data, error } = await client
    .from("polls")
    .select(pollColumns)
    .is("deleted_at", null)
    .order("futsal_date", { ascending: false })
    .order("start_time", { ascending: true });

  if (!error) return data;

  // Migration not yet applied — fall back to pre-migration schema
  const { data: legacyData, error: legacyError } = await client
    .from("polls")
    .select(preMigrationColumns)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (legacyError)
    throw new AppError("DATABASE_ERROR", "Unable to load polls.", legacyError);

  return legacyData.map((poll) => ({
    ...poll,
    futsal_date: poll.created_at.slice(0, 10),
    start_time: null,
    venue: null,
    status: "scheduled" as const,
    deleted_at: null,
    deleted_by: null,
  }));
}

export async function getVotesForPolls(
  client: Client,
  pollIds: readonly string[],
): Promise<Vote[]> {
  if (pollIds.length === 0) return [];
  const { data, error } = await client
    .from("votes")
    .select(voteColumns)
    .in("poll_id", [...pollIds]);

  if (error)
    throw new AppError("DATABASE_ERROR", "Unable to load votes.", error);
  return data;
}

export async function getActivePollById(
  client: Client,
  pollId: string,
): Promise<Poll | null> {
  const { data, error } = await client
    .from("polls")
    .select(pollColumns)
    .eq("id", pollId)
    .is("deleted_at", null)
    .maybeSingle();

  if (!error) return data;

  // Migration not yet applied
  const { data: legacyData, error: legacyError } = await client
    .from("polls")
    .select(preMigrationColumns)
    .eq("id", pollId)
    .eq("is_active", true)
    .maybeSingle();

  if (legacyError)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to load the poll.",
      legacyError,
    );
  if (!legacyData) return null;
  return {
    ...legacyData,
    futsal_date: legacyData.created_at.slice(0, 10),
    start_time: null,
    venue: null,
    status: "scheduled" as const,
    deleted_at: null,
    deleted_by: null,
  };
}

export async function createPoll(
  client: Client,
  values: Database["public"]["Tables"]["polls"]["Insert"],
): Promise<Poll> {
  const { data, error } = await client
    .from("polls")
    .insert(values)
    .select(pollColumns)
    .single();

  if (!error) return data;

  // Migration not yet applied — insert without new columns
  const {
    futsal_date,
    start_time,
    venue,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    status: _status,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    deleted_at: _da,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    deleted_by: _db,
    ...legacyValues
  } = values;
  const { data: legacyData, error: legacyError } = await client
    .from("polls")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .insert(legacyValues as any)
    .select(preMigrationColumns)
    .single();

  if (legacyError)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to create the poll.",
      legacyError,
    );
  return {
    ...legacyData,
    futsal_date: futsal_date ?? legacyData.created_at.slice(0, 10),
    start_time: start_time ?? null,
    venue: venue ?? null,
    status: "scheduled" as const,
    deleted_at: null,
    deleted_by: null,
  };
}

export async function saveVote(
  client: Client,
  values: Database["public"]["Tables"]["votes"]["Insert"],
) {
  const { data, error } = await client
    .from("votes")
    .upsert(values, { onConflict: "poll_id,user_id" })
    .select(voteColumns)
    .single();

  if (error)
    throw new AppError("DATABASE_ERROR", "Unable to save your vote.", error);
  return data;
}

export async function deleteVote(
  client: Client,
  pollId: string,
  userId: string,
) {
  const { error } = await client
    .from("votes")
    .delete()
    .eq("poll_id", pollId)
    .eq("user_id", userId);

  if (error)
    throw new AppError("DATABASE_ERROR", "Unable to remove your vote.", error);
}

export async function softDeletePoll(
  client: Client,
  pollId: string,
  userId: string,
) {
  const { data, error } = await client
    .from("polls")
    .update({
      deleted_at: new Date().toISOString(),
      deleted_by: userId,
      is_active: false,
      status: "archived",
      updated_at: new Date().toISOString(),
    })
    .eq("id", pollId)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (!error) {
    if (!data) throw new AppError("NOT_FOUND", "This poll no longer exists.");
    return;
  }

  // Migration not yet applied — fall back to just deactivating
  const { data: legacyData, error: legacyError } = await client
    .from("polls")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", pollId)
    .eq("is_active", true)
    .select("id")
    .maybeSingle();

  if (legacyError)
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to delete the poll.",
      legacyError,
    );
  if (!legacyData)
    throw new AppError("NOT_FOUND", "This poll no longer exists.");
}
