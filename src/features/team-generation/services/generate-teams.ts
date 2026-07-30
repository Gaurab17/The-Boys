import type { PlayerPosition } from "@/types/database";

export interface TeamParticipant {
  id: string;
  name: string;
  email: string;
  position: PlayerPosition;
  avatar_url?: string | null;
}

export interface GeneratedTeam {
  id: string;
  name: string;
  players: TeamParticipant[];
  formation: string;
}

export interface GenerateTeamsOptions {
  teamCount?: number;
  random?: () => number;
}

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const targetIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    const target = shuffled[targetIndex];
    if (current === undefined || target === undefined) continue;
    shuffled[index] = target;
    shuffled[targetIndex] = current;
  }
  return shuffled;
}

function formationFor(playerCount: number) {
  if (playerCount <= 5) return "1-2-2";
  if (playerCount <= 7) return "1-2-3-1";
  return "1-3-2-1";
}

export function generateTeams(
  participants: readonly TeamParticipant[],
  options: GenerateTeamsOptions = {},
): GeneratedTeam[] {
  const uniqueParticipants = [
    ...new Map(
      participants.map((participant) => [participant.id, participant]),
    ).values(),
  ];

  if (uniqueParticipants.length === 0) return [];

  const defaultTeamCount = Math.max(
    2,
    Math.ceil(uniqueParticipants.length / 5),
  );
  const teamCount = Math.min(
    uniqueParticipants.length,
    Math.max(1, Math.floor(options.teamCount ?? defaultTeamCount)),
  );
  const random = options.random ?? Math.random;
  const teams: GeneratedTeam[] = Array.from(
    { length: teamCount },
    (_, index) => ({
      id: `team-${index + 1}`,
      name: `Team ${index + 1}`,
      players: [],
      formation: "",
    }),
  );

  const goalkeepers = shuffle(
    uniqueParticipants.filter((player) => player.position === "goalkeeper"),
    random,
  );
  const fieldPlayers = shuffle(
    uniqueParticipants.filter(
      (player) =>
        player.position !== "goalkeeper" && player.position !== "flexible",
    ),
    random,
  );
  const flexiblePlayers = shuffle(
    uniqueParticipants.filter((player) => player.position === "flexible"),
    random,
  );

  for (const player of [...goalkeepers, ...fieldPlayers, ...flexiblePlayers]) {
    const orderedTeams = [...teams].sort((first, second) => {
      const sizeDifference = first.players.length - second.players.length;
      if (sizeDifference !== 0) return sizeDifference;

      const firstHasPosition = first.players.some(
        (member) => member.position === player.position,
      );
      const secondHasPosition = second.players.some(
        (member) => member.position === player.position,
      );
      return Number(firstHasPosition) - Number(secondHasPosition);
    });
    orderedTeams[0]?.players.push(player);
  }

  return teams.map((team) => ({
    ...team,
    formation: formationFor(team.players.length),
  }));
}
