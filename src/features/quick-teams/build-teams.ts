export interface QuickPlayer {
  id: string;
  name: string;
  isKeeper: boolean;
}

export interface QuickTeam {
  id: string;
  name: string;
  /** Outfield players only. */
  playerIds: string[];
  /** A keeper can be shared, so the same id may appear on several teams. */
  keeperId: string | null;
}

export const OUTFIELD_PER_TEAM = 4;
export const MIN_TEAMS = 2;
export const MAX_TEAMS = 10;

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    const current = shuffled[index] as T;
    shuffled[index] = shuffled[target] as T;
    shuffled[target] = current;
  }
  return shuffled;
}

/**
 * Suggested team count for 5-a-side: four outfield players plus a keeper.
 * Without marked keepers every team needs five players (one goes in goal).
 */
export function suggestTeamCount(players: readonly QuickPlayer[]) {
  const keepers = players.filter((player) => player.isKeeper).length;
  const outfield = players.length - keepers;
  const perTeam = keepers > 0 ? OUTFIELD_PER_TEAM : OUTFIELD_PER_TEAM + 1;
  const count =
    keepers > 0
      ? Math.ceil(outfield / perTeam)
      : Math.ceil(players.length / perTeam);
  return clampTeamCount(count);
}

export function clampTeamCount(count: number) {
  return Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, Math.floor(count)));
}

export function defaultTeamName(index: number) {
  return `Team ${String.fromCharCode(65 + index)}`;
}

/**
 * Randomly splits players into teams. Outfield players are dealt so team sizes
 * differ by at most one. Keepers go one per team; when there are fewer keepers
 * than teams they are shared, and surplus keepers play outfield.
 */
export function buildTeams(
  players: readonly QuickPlayer[],
  teamCount: number,
  random: () => number = Math.random,
): QuickTeam[] {
  const count = clampTeamCount(teamCount);
  const keepers = shuffle(
    players.filter((player) => player.isKeeper),
    random,
  );
  const assignedKeepers = keepers.slice(0, count);
  const surplusKeepers = keepers.slice(count);
  const outfield = shuffle(
    [...players.filter((player) => !player.isKeeper), ...surplusKeepers],
    random,
  );

  const teams: QuickTeam[] = Array.from({ length: count }, (_, index) => ({
    id: `team-${index + 1}`,
    name: defaultTeamName(index),
    playerIds: [],
    keeperId:
      assignedKeepers.length > 0
        ? (assignedKeepers[index % assignedKeepers.length]?.id ?? null)
        : null,
  }));

  outfield.forEach((player, index) => {
    teams[index % count]?.playerIds.push(player.id);
  });

  return teams;
}
