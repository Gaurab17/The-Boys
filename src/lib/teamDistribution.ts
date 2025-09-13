import { Vote, User, Team } from "./supabase";
import { supabase } from "./supabase";

export interface TeamMemberUI {
  id: string;
  name: string;
  email: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  skill_level: "beginner" | "intermediate" | "advanced";
  avatar_url?: string;
}

export interface TeamUI {
  id: string;
  name: string;
  players: TeamMemberUI[];
  formation: string;
}

export function distributeTeams(
  votes: Vote[],
  users: User[],
  teamCount?: number
): TeamUI[] {
  // Calculate optimal team count if not provided
  if (!teamCount) {
    const totalPlayers = votes.length;
    // Each team can have max 5 players, so calculate teams needed
    teamCount = Math.max(2, Math.ceil(totalPlayers / 5)); // At least 2 teams, more if needed
  }

  // Get user details for each vote
  const teamMembers: TeamMemberUI[] = votes.map((vote) => {
    const user = users.find((u) => u.id === vote.user_id);
    return {
      id: vote.user_id,
      name: user?.name || vote.user_name || "Unknown",
      email: user?.email || "",
      position: vote.position,
      skill_level: user?.skill_level || "intermediate",
      avatar_url: vote.user_avatar || user?.avatar_url,
    };
  });

  // Sort by skill level (advanced first)
  const skillOrder = { advanced: 3, intermediate: 2, beginner: 1 };
  teamMembers.sort(
    (a, b) => skillOrder[b.skill_level] - skillOrder[a.skill_level]
  );

  // Distribute players to teams
  const teams: TeamUI[] = Array.from({ length: teamCount }, (_, i) => ({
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

  // Goalkeepers are optional - any player can play in goal

  // Distribute other positions with 5-player limit per team
  const otherPositions = ["defender", "midfielder", "forward"];

  otherPositions.forEach((position) => {
    const players = teamMembers.filter((m) => m.position === position);
    players.forEach((player) => {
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

export function canFormTeams(votes: Vote[]): boolean {
  const totalPlayers = votes.length;
  // Only requirement is having enough total players - goalkeepers are optional
  return totalPlayers >= 10; // Need at least 10 players total
}

// Save teams to database - handles team creation and member assignment
export async function saveTeams(
  pollId: string,
  teams: TeamUI[]
): Promise<Team[]> {
  try {
    // Validate input data
    if (!pollId || !teams || teams.length === 0) {
      console.error("Invalid input data for saveTeams:", { pollId, teams });
      return [];
    }

    // Delete existing teams for this poll to avoid duplicates
    const { error: deleteError } = await supabase
      .from("teams")
      .delete()
      .eq("poll_id", pollId);

    if (deleteError) {
      console.error("Error deleting existing teams:", deleteError);
    }

    const savedTeams: Team[] = [];

    for (const team of teams) {
      // Validate team data
      if (!team.name || !team.id) {
        console.error("Invalid team data:", team);
        continue;
      }

      // Create team record
      const { data: teamData, error: teamError } = await supabase
        .from("teams")
        .insert({
          poll_id: pollId,
          team_name: team.name,
          players: team.players.map((p) => p.id), // Store as array of user IDs
        })
        .select()
        .single();

      if (teamError) {
        console.error("Error creating team:", teamError);
        console.error("Team data being inserted:", {
          poll_id: pollId,
          name: team.name,
          formation: team.formation,
        });
        console.error("Full team object:", team);
        continue;
      }

      // Team members are stored as player IDs array in the old structure

      savedTeams.push(teamData);
    }

    return savedTeams;
  } catch (error) {
    console.error("Error saving teams:", error);
    return [];
  }
}

// Load teams from database with member details and position assignments
export async function loadTeams(pollId: string): Promise<TeamUI[]> {
  try {
    const { data: teams, error: teamsError } = await supabase
      .from("teams")
      .select("*")
      .eq("poll_id", pollId)
      .order("created_at", { ascending: true });

    if (teamsError) {
      console.error("Error loading teams:", teamsError);
      return [];
    }

    if (!teams || teams.length === 0) {
      return [];
    }

    // Get all unique player IDs from all teams
    const allPlayerIds = [
      ...new Set(teams.flatMap((team) => team.players || [])),
    ];

    // Fetch user details for all players
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("*")
      .in("id", allPlayerIds);

    if (usersError) {
      console.error("Error loading users:", usersError);
      return [];
    }

    // Fetch votes to get avatar URLs
    const { data: votes, error: votesError } = await supabase
      .from("votes")
      .select("*")
      .eq("poll_id", pollId);

    if (votesError) {
      console.error("Error loading votes:", votesError);
      return [];
    }

    // Create a map of user ID to user data
    const usersMap = (users || []).reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {} as Record<string, User>);

    // Create a map of user ID to vote data (for avatar URLs)
    const votesMap = (votes || []).reduce((acc, vote) => {
      acc[vote.user_id] = vote;
      return acc;
    }, {} as Record<string, Vote>);

    return teams.map((team) => ({
      id: team.id,
      name: team.team_name,
      formation: "",
      players: (team.players || []).map((playerId: string) => {
        const user = usersMap[playerId];
        const vote = votesMap[playerId];
        return {
          id: playerId,
          name: user?.name || vote?.user_name || "Unknown",
          email: user?.email || "",
          position: user?.position || vote?.position || "midfielder",
          skill_level: user?.skill_level || "intermediate",
          avatar_url: vote?.user_avatar || user?.avatar_url,
        };
      }),
    }));
  } catch (error) {
    console.error("Error loading teams:", error);
    return [];
  }
}
