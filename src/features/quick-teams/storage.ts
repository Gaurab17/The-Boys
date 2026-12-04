import { z } from "zod";

import type { QuickPlayer, QuickTeam } from "./build-teams";

const DRAFT_KEY = "the-boys:quick-teams:draft:v1";
const KEEPER_PREFS_KEY = "the-boys:quick-teams:keepers:v1";

export type QuickTeamsStep = "names" | "teams" | "confirmed";

export interface QuickTeamsDraft {
  title: string;
  rawText: string;
  excluded: string[];
  /** Keeper taps made in this session; beat paste hints and remembered keepers. */
  keeperOverrides: Record<string, boolean>;
  teamCount: number | null;
  players: QuickPlayer[];
  teams: QuickTeam[];
  step: QuickTeamsStep;
}

const draftSchema = z.object({
  title: z.string().max(80),
  rawText: z.string().max(20_000),
  excluded: z.array(z.string()),
  keeperOverrides: z.record(z.string(), z.boolean()).default({}),
  teamCount: z.number().int().nullable(),
  players: z.array(
    z.object({ id: z.string(), name: z.string(), isKeeper: z.boolean() }),
  ),
  teams: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      playerIds: z.array(z.string()),
      keeperId: z.string().nullable(),
    }),
  ),
  step: z.enum(["names", "teams", "confirmed"]),
});

const keeperPrefsSchema = z.record(z.string(), z.boolean());

export function defaultTitle(date = new Date()) {
  const label = date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return `Futsal · ${label}`;
}

export function emptyDraft(): QuickTeamsDraft {
  return {
    title: defaultTitle(),
    rawText: "",
    excluded: [],
    keeperOverrides: {},
    teamCount: null,
    players: [],
    teams: [],
    step: "names",
  };
}

function read<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or disabled: the session still works, it just isn't kept.
  }
}

export function loadDraft(): QuickTeamsDraft {
  return read(DRAFT_KEY, draftSchema) ?? emptyDraft();
}

export function saveDraft(draft: QuickTeamsDraft) {
  write(DRAFT_KEY, draft);
}

/** Remembered keeper choices by name key, kept across sessions. */
export function loadKeeperPrefs(): Record<string, boolean> {
  return read(KEEPER_PREFS_KEY, keeperPrefsSchema) ?? {};
}

export function saveKeeperPrefs(prefs: Record<string, boolean>) {
  write(KEEPER_PREFS_KEY, prefs);
}
