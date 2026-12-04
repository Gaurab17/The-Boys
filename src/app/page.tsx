import { DashboardView } from "@/components/dashboard/DashboardView";
import { GoogleAuth } from "@/components/auth/GoogleAuth";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import {
  getActivePolls,
  getVotesForPolls,
} from "@/server/repositories/poll.repository";
import { getTeamsForPolls } from "@/server/repositories/team.repository";
import {
  getUserProfile,
  getUserProfiles,
} from "@/server/repositories/user.repository";
import { getDevBypassUser } from "@/server/dev-auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const client = await createClient();
  const { data } = await client.auth.getUser();

  const devUser = data.user ? null : getDevBypassUser();
  const authUser = data.user;
  if (!authUser && !devUser) {
    return <GoogleAuth />;
  }
  const userId = authUser?.id ?? devUser?.id ?? "";

  // Load all dashboard data in parallel; degrade gracefully on failures.
  const [pollsResult, profileResult, usersResult] = await Promise.allSettled([
    getActivePolls(client),
    getUserProfile(client, userId),
    getUserProfiles(client),
  ]);

  const polls = pollsResult.status === "fulfilled" ? pollsResult.value : [];
  const pollIds = polls.map((p) => p.id);

  const [votesResult, teamsResult] = await Promise.allSettled([
    getVotesForPolls(client, pollIds),
    getTeamsForPolls(client, pollIds),
  ]);

  if (pollsResult.status === "rejected") {
    logger.error("getActivePolls failed", pollsResult.reason, {
      action: "dashboard.load",
    });
  }
  if (profileResult.status === "rejected") {
    logger.error("getUserProfile failed", profileResult.reason, {
      action: "dashboard.load",
      userId,
    });
  }

  const meta = authUser?.user_metadata ?? {};
  const fallbackName =
    (typeof meta.full_name === "string" && meta.full_name) ||
    authUser?.email?.split("@")[0] ||
    "Player";

  const currentUser =
    devUser ??
    (profileResult.status === "fulfilled" && profileResult.value
      ? profileResult.value
      : {
          id: userId,
          email: authUser?.email ?? "",
          name: fallbackName,
          position: "midfielder" as const,
          avatar_url:
            typeof meta.avatar_url === "string" ? meta.avatar_url : null,
          role: "USER" as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

  return (
    <DashboardView
      currentUser={currentUser}
      polls={polls}
      votes={votesResult.status === "fulfilled" ? votesResult.value : []}
      users={usersResult.status === "fulfilled" ? usersResult.value : []}
      teams={teamsResult.status === "fulfilled" ? teamsResult.value : []}
    />
  );
}
