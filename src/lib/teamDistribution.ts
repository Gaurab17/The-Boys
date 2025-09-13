import { Vote, User } from "./supabase";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  skill_level: "beginner" | "intermediate" | "advanced";
}

export interface Team {
  id: string;
  name: string;
  players: TeamMember[];
  formation: string;
}

export function distributeTeams(
  votes: Vote[],
  users: User[],
  teamCount?: number
): Team[] {
  // Calculate optimal team count if not provided
  if (!teamCount) {
    const totalPlayers = votes.length;
    // Each team can have max 5 players, so calculate teams needed
    teamCount = Math.max(2, Math.ceil(totalPlayers / 5)); // At least 2 teams, more if needed
  }
  // Group votes by position (currently unused but kept for future use)
  // const positionGroups = votes.reduce((acc, vote) => {
  //   if (!acc[vote.position]) {
  //     acc[vote.position] = [];
  //   }
  //   acc[vote.position].push(vote);
  //   return acc;
  // }, {} as Record<string, Vote[]>);

  // Get user details for each vote
  const teamMembers: TeamMember[] = votes.map((vote) => {
    const user = users.find((u) => u.id === vote.user_id);
    return {
      id: vote.user_id,
      name: user?.name || "Unknown",
      email: user?.email || "",
      position: vote.position,
      skill_level: user?.skill_level || "intermediate",
    };
  });

  // Sort by skill level (advanced first)
  const skillOrder = { advanced: 3, intermediate: 2, beginner: 1 };
  teamMembers.sort(
    (a, b) => skillOrder[b.skill_level] - skillOrder[a.skill_level]
  );

  // Distribute players to teams
  const teams: Team[] = Array.from({ length: teamCount }, (_, i) => ({
    id: `team-${i + 1}`,
    name: `Team ${i + 1}`,
    players: [],
    formation: "",
  }));

  // Distribute goalkeepers first (if any exist)
  const goalkeepers = teamMembers.filter((m) => m.position === "goalkeeper");
  goalkeepers.forEach((gk, index) => {
    teams[index % teamCount].players.push(gk);
  });

  // Note: Goalkeepers are completely optional in futsal
  // Any player can play in goal, so teams without dedicated goalkeepers are perfectly fine

  // Distribute other positions with 5-player limit per team
  const otherPositions = ["defender", "midfielder", "forward"];

  otherPositions.forEach((position) => {
    const players = teamMembers.filter((m) => m.position === position);
    players.forEach((player, index) => {
      // Find the first team that has less than 5 players
      let targetTeamIndex = 0;
      for (let i = 0; i < teams.length; i++) {
        if (teams[i].players.length < 5) {
          targetTeamIndex = i;
          break;
        }
      }
      teams[targetTeamIndex].players.push(player);
    });
  });

  // Set formation based on team size
  teams.forEach((team) => {
    const playerCount = team.players.length;
    if (playerCount <= 5) {
      team.formation = "1-2-2"; // 1 GK, 2 DEF, 2 MID/FWD
    } else if (playerCount <= 7) {
      team.formation = "1-2-3-1"; // 1 GK, 2 DEF, 3 MID, 1 FWD
    } else {
      team.formation = "1-3-2-1"; // 1 GK, 3 DEF, 2 MID, 1 FWD
    }
  });

  return teams;
}

export function getPositionCounts(votes: Vote[]): Record<string, number> {
  return votes.reduce((acc, vote) => {
    acc[vote.position] = (acc[vote.position] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

export function canFormTeams(votes: Vote[], teamCount: number = 2): boolean {
  const positionCounts = getPositionCounts(votes);
  const totalPlayers = votes.length;

  // Goalkeepers are optional - any player can play in goal in futsal
  const goalkeepers = positionCounts.goalkeeper || 0;
  const minPlayersPerTeam = 5; // Need at least 10 players total (5 per team)

  // Calculate team count based on 5 players per team maximum
  const actualTeamCount = Math.max(2, Math.ceil(totalPlayers / 5)); // At least 2 teams, more if needed

  console.log("Team formation check:", {
    totalPlayers,
    goalkeepers,
    actualTeamCount,
    maxPlayersPerTeam: 5,
    canForm: totalPlayers >= 10, // Need at least 10 players total
  });

  // Only requirement is having enough total players - goalkeepers are optional
  return totalPlayers >= 10; // Need at least 10 players total
}
