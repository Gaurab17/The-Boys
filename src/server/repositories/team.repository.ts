import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { AppError } from "@/lib/errors/app-error";
import type { Database, Team } from "@/types/database";

type Client = SupabaseClient<Database>;
const teamColumns = "id,poll_id,team_name,players,created_at,updated_at";

export async function getTeamsForPolls(
  client: Client,
  pollIds: readonly string[],
): Promise<Team[]> {
  if (pollIds.length === 0) return [];
  const { data, error } = await client
    .from("teams")
    .select(teamColumns)
    .in("poll_id", [...pollIds])
    .order("created_at");

  if (error)
    throw new AppError("DATABASE_ERROR", "Unable to load teams.", error);
  return data;
}

export async function replaceTeams(
  client: Client,
  pollId: string,
  teams: Array<{ name: string; playerIds: string[] }>,
) {
  const { error: deleteError } = await client
    .from("teams")
    .delete()
    .eq("poll_id", pollId);
  if (deleteError) {
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to update teams.",
      deleteError,
    );
  }

  if (teams.length === 0) return [];
  const { data, error } = await client
    .from("teams")
    .insert(
      teams.map((team) => ({
        poll_id: pollId,
        team_name: team.name,
        players: team.playerIds,
      })),
    )
    .select(teamColumns);

  if (error)
    throw new AppError("DATABASE_ERROR", "Unable to update teams.", error);
  return data;
}
