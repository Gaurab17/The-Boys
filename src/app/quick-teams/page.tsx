import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { QuickTeams } from "@/features/quick-teams/components/QuickTeamsBuilder";
import { canGenerateTeams } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { getDevBypassUser } from "@/server/dev-auth";
import { getUserProfile } from "@/server/repositories/user.repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quick Teams · The Boys",
};

export default async function QuickTeamsPage() {
  if (getDevBypassUser()) return <QuickTeams />;

  const client = await createClient();
  const { data } = await client.auth.getUser();
  if (!data.user) redirect("/");

  const profile = await getUserProfile(client, data.user.id).catch(() => null);
  if (!profile || !canGenerateTeams(profile.role)) redirect("/");

  return <QuickTeams />;
}
