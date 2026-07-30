import type { User as AuthUser } from "@supabase/supabase-js";

import { GoogleAuth } from "@/components/auth/GoogleAuth";
import { PollDashboard } from "@/features/polls/components/PollDashboard";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types/database";
import {
  getActivePolls,
  getVotesForPolls,
} from "@/server/repositories/poll.repository";
import { getTeamsForPolls } from "@/server/repositories/team.repository";
import {
  getUserProfile,
  getUserProfiles,
} from "@/server/repositories/user.repository";

export const dynamic = "force-dynamic";

/** Build a minimal UserProfile from auth metadata when the DB row is unavailable. */
function syntheticProfile(authUser: AuthUser): UserProfile {
  const meta = authUser.user_metadata;
  return {
    id: authUser.id,
    email: authUser.email ?? "",
    name:
      (typeof meta.full_name === "string" && meta.full_name) ||
      authUser.email?.split("@")[0] ||
      "Player",
    position: "midfielder",
    avatar_url: typeof meta.avatar_url === "string" ? meta.avatar_url : null,
    role: "USER",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

async function loadDashboardData(
  client: Awaited<ReturnType<typeof createClient>>,
  authUser: AuthUser,
) {
  // Polls must succeed — they're the core of the page.
  const polls = await getActivePolls(client);
  const pollIds = polls.map(({ id }) => id);

  // User-table queries and secondary data degrade gracefully.
  const [profileResult, usersResult, votesResult, teamsResult] =
    await Promise.allSettled([
      getUserProfile(client, authUser.id),
      getUserProfiles(client),
      getVotesForPolls(client, pollIds),
      getTeamsForPolls(client, pollIds),
    ]);

  if (profileResult.status === "rejected") {
    logger.error("getUserProfile failed", profileResult.reason, {
      action: "dashboard.load",
      userId: authUser.id,
    });
  }
  if (usersResult.status === "rejected") {
    logger.error("getUserProfiles failed", usersResult.reason, {
      action: "dashboard.load",
    });
  }

  const currentUser =
    profileResult.status === "fulfilled"
      ? (profileResult.value ?? syntheticProfile(authUser))
      : syntheticProfile(authUser);

  return {
    polls,
    users: usersResult.status === "fulfilled" ? usersResult.value : [],
    currentUser,
    votes: votesResult.status === "fulfilled" ? votesResult.value : [],
    teams: teamsResult.status === "fulfilled" ? teamsResult.value : [],
  };
}

export default async function Home() {
  const client = await createClient();
  const { data } = await client.auth.getUser();

  if (!data.user) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
        <GoogleAuth />
      </div>
    );
  }

  const { polls, users, currentUser, votes, teams } = await loadDashboardData(
    client,
    data.user,
  );

  return (
    <PollDashboard
      initialPolls={polls}
      initialTeams={teams}
      initialVotes={votes}
      currentUser={currentUser}
      users={users}
    />
  );
}
