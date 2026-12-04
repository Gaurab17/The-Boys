"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  buildTeams,
  suggestTeamCount,
  type QuickPlayer,
  type QuickTeam,
} from "../build-teams";
import { parseNames } from "../parse-names";
import {
  emptyDraft,
  loadDraft,
  loadKeeperPrefs,
  saveDraft,
  saveKeeperPrefs,
  type QuickTeamsDraft,
} from "../storage";
import { ConfirmedStep } from "./ConfirmedStep";
import { NamesStep } from "./NamesStep";
import { TeamsStep } from "./TeamsStep";

const MAX_UNDO = 20;

const noopSubscribe = () => () => {};

/** Local storage only exists in the browser, so render the builder after mount. */
export function QuickTeams() {
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return isClient ? (
    <QuickTeamsBuilder />
  ) : (
    <Shell wide={false} heading="Quick Teams">
      <div className="h-64 animate-pulse rounded-2xl bg-white/3" />
    </Shell>
  );
}

function Shell({
  wide,
  heading,
  children,
}: {
  wide: boolean;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <main
      className={cn(
        "mx-auto px-4 pt-5 sm:pt-10",
        wide ? "max-w-5xl" : "max-w-xl",
      )}
    >
      <div className="mb-5 flex items-center justify-between">
        <h1
          className="text-2xl font-bold text-text-primary"
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.02em",
          }}
        >
          {heading}
        </h1>
        <Link
          href="/"
          aria-label="Close"
          className="flex size-10 items-center justify-center rounded-full text-text-secondary transition hover:bg-white/6 hover:text-text-primary"
        >
          <X className="size-5" />
        </Link>
      </div>
      {children}
    </main>
  );
}

function QuickTeamsBuilder() {
  const [draft, setDraft] = useState<QuickTeamsDraft>(loadDraft);
  const [keeperPrefs, setKeeperPrefs] = useState(loadKeeperPrefs);
  const [history, setHistory] = useState<QuickTeam[][]>([]);

  useEffect(() => saveDraft(draft), [draft]);
  useEffect(() => saveKeeperPrefs(keeperPrefs), [keeperPrefs]);

  const parsed = useMemo(() => parseNames(draft.rawText), [draft.rawText]);
  const excluded = useMemo(() => new Set(draft.excluded), [draft.excluded]);
  const roster = useMemo<QuickPlayer[]>(
    () =>
      parsed
        .filter((name) => !excluded.has(name.key))
        .map((name) => ({
          id: name.key,
          name: name.name,
          isKeeper:
            draft.keeperOverrides[name.key] ??
            (name.keeperHint || (keeperPrefs[name.key] ?? false)),
        })),
    [parsed, excluded, keeperPrefs, draft.keeperOverrides],
  );
  const removedCount = parsed.length - roster.length;
  const teamCount = draft.teamCount ?? suggestTeamCount(roster);

  const update = (patch: Partial<QuickTeamsDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const changeTeams = (teams: QuickTeam[]) => {
    setHistory((current) => [...current.slice(-(MAX_UNDO - 1)), draft.teams]);
    update({ teams });
  };

  const handleGenerate = () => {
    setHistory([]);
    update({
      players: roster,
      teams: buildTeams(roster, teamCount),
      step: "teams",
    });
  };

  const handleUndo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((current) => current.slice(0, -1));
    update({ teams: previous });
  };

  const handleNewSession = () => {
    if (!window.confirm("Clear these teams and start over?")) return;
    setHistory([]);
    setDraft(emptyDraft());
  };

  if (draft.step === "teams") {
    return (
      <Shell wide heading={`${draft.teams.length} teams`}>
        <TeamsStep
          players={draft.players}
          teams={draft.teams}
          canUndo={history.length > 0}
          onChange={changeTeams}
          onRename={(teams) => update({ teams })}
          onUndo={handleUndo}
          onReshuffle={() =>
            changeTeams(buildTeams(draft.players, draft.teams.length))
          }
          onBack={() => update({ step: "names" })}
          onConfirm={() => update({ step: "confirmed" })}
        />
      </Shell>
    );
  }

  if (draft.step === "confirmed") {
    return (
      <Shell wide={false} heading="Share">
        <ConfirmedStep
          title={draft.title}
          players={draft.players}
          teams={draft.teams}
          onTitleChange={(title) => update({ title })}
          onEdit={() => update({ step: "teams" })}
          onNewSession={handleNewSession}
        />
      </Shell>
    );
  }

  return (
    <Shell wide={false} heading="Quick Teams">
      <NamesStep
        rawText={draft.rawText}
        roster={roster}
        removedCount={removedCount}
        teamCount={teamCount}
        onTextChange={(rawText) => update({ rawText, teamCount: null })}
        onAppendText={(text) =>
          setDraft((current) => ({
            ...current,
            rawText: current.rawText.trim()
              ? `${current.rawText.trimEnd()}\n${text}`
              : text,
            teamCount: null,
          }))
        }
        onToggleKeeper={(player) => {
          update({
            keeperOverrides: {
              ...draft.keeperOverrides,
              [player.id]: !player.isKeeper,
            },
          });
          setKeeperPrefs((current) => ({
            ...current,
            [player.id]: !player.isKeeper,
          }));
        }}
        onRemove={(player) =>
          update({ excluded: [...draft.excluded, player.id] })
        }
        onRestoreRemoved={() => update({ excluded: [] })}
        onTeamCountChange={(count) => update({ teamCount: count })}
        onGenerate={handleGenerate}
      />
    </Shell>
  );
}
