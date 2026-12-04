import type { QuickTeam } from "./build-teams";

export function findTeamOf(teams: readonly QuickTeam[], playerId: string) {
  return teams.find((team) => team.playerIds.includes(playerId));
}

export function movePlayer(
  teams: readonly QuickTeam[],
  playerId: string,
  targetTeamId: string,
): QuickTeam[] {
  const source = findTeamOf(teams, playerId);
  if (!source || source.id === targetTeamId) return [...teams];
  if (!teams.some((team) => team.id === targetTeamId)) return [...teams];

  return teams.map((team) => {
    if (team.id === source.id) {
      return {
        ...team,
        playerIds: team.playerIds.filter((id) => id !== playerId),
      };
    }
    if (team.id === targetTeamId) {
      return { ...team, playerIds: [...team.playerIds, playerId] };
    }
    return team;
  });
}

export function swapPlayers(
  teams: readonly QuickTeam[],
  firstId: string,
  secondId: string,
): QuickTeam[] {
  if (firstId === secondId) return [...teams];
  if (!findTeamOf(teams, firstId) || !findTeamOf(teams, secondId)) {
    return [...teams];
  }

  return teams.map((team) => ({
    ...team,
    playerIds: team.playerIds.map((id) =>
      id === firstId ? secondId : id === secondId ? firstId : id,
    ),
  }));
}

export function setKeeper(
  teams: readonly QuickTeam[],
  teamId: string,
  keeperId: string | null,
): QuickTeam[] {
  return teams.map((team) =>
    team.id === teamId ? { ...team, keeperId } : team,
  );
}

export function renameTeam(
  teams: readonly QuickTeam[],
  teamId: string,
  name: string,
): QuickTeam[] {
  return teams.map((team) =>
    team.id === teamId ? { ...team, name: name.slice(0, 24) } : team,
  );
}

/** Other teams that share this team's keeper, for "also keeps for…" labels. */
export function sharedKeeperTeams(
  teams: readonly QuickTeam[],
  team: QuickTeam,
): QuickTeam[] {
  if (!team.keeperId) return [];
  return teams.filter(
    (other) => other.id !== team.id && other.keeperId === team.keeperId,
  );
}
