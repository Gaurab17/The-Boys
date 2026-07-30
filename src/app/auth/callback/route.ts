import { NextResponse } from "next/server";

import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedPath = requestUrl.searchParams.get("next");
  const nextPath = requestedPath?.startsWith("/") ? requestedPath : "/";

  if (!code) {
    return NextResponse.redirect(
      new URL("/?authError=missing-code", requestUrl),
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  const email = data.user?.email;
  if (error || !data.user || !email) {
    logger.error("OAuth code exchange failed", error, {
      action: "auth.callback",
    });
    return NextResponse.redirect(
      new URL("/?authError=sign-in-failed", requestUrl),
    );
  }

  const user = data.user;
  const { error: profileError } = await supabase.from("users").upsert(
    {
      id: user.id,
      email,
      name:
        (typeof user.user_metadata.full_name === "string" &&
          user.user_metadata.full_name) ||
        email.split("@")[0] ||
        "Player",
      position: "midfielder",
      avatar_url:
        typeof user.user_metadata.avatar_url === "string"
          ? user.user_metadata.avatar_url
          : null,
      role: "USER",
    },
    { onConflict: "id", ignoreDuplicates: true },
  );

  if (profileError) {
    logger.error("Profile creation failed", profileError, {
      action: "auth.callback",
      userId: user.id,
    });
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl));
}
