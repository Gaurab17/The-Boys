"use client";

import { useState } from "react";
import { ArrowLeft, ChevronDown, Shuffle, Undo2, X } from "lucide-react";

import { cn } from "@/lib/utils";

import type { QuickPlayer, QuickTeam } from "../build-teams";
import { teamColor } from "../team-colors";
import {
  findTeamOf,
  movePlayer,
  renameTeam,
  setKeeper,
  swapPlayers,
} from "../team-edits";
import { BottomBar, IconButton, PrimaryButton, TextButton } from "./controls";

interface TeamsStepProps {
  players: QuickPlayer[];
  teams: QuickTeam[];
  canUndo: boolean;
  onChange: (teams: QuickTeam[]) => void;
  /** Renames skip the undo history so typing doesn't fill it up. */
  onRename: (teams: QuickTeam[]) => void;
  onUndo: () => void;
  onReshuffle: () => void;
  onBack: () => void;
  onConfirm: () => void;
}

export function TeamsStep({
  players,
  teams,
  canUndo,
  onChange,
  onRename,
  onUndo,
  onReshuffle,
  onBack,
  onConfirm,
}: TeamsStepProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const byId = new Map(players.map((player) => [player.id, player]));
  const nameOf = (id: string) => byId.get(id)?.name ?? id;
  const outfieldIds = new Set(teams.flatMap((team) => team.playerIds));
  const keeperOptions = players.filter(
    (player) => player.isKeeper && !outfieldIds.has(player.id),
  );
  const selectedTeamId = selectedId
    ? findTeamOf(teams, selectedId)?.id
    : undefined;

  const handlePlayerTap = (playerId: string, teamId: string) => {
    if (!selectedId || teamId === selectedTeamId) {
      setSelectedId(playerId === selectedId ? null : playerId);
      return;
    }
    onChange(swapPlayers(teams, selectedId, playerId));
    setSelectedId(null);
  };

  const handleMoveHere = (teamId: string) => {
    if (!selectedId) return;
    onChange(movePlayer(teams, selectedId, teamId));
    setSelectedId(null);
  };

  return (
    <div className="pb-28">
      <div className="mb-4 flex items-center justify-between">
        <IconButton aria-label="Back to names" onClick={onBack}>
          <ArrowLeft className="size-5" />
        </IconButton>
        <div className="flex items-center">
          <IconButton aria-label="Undo" disabled={!canUndo} onClick={onUndo}>
            <Undo2 className="size-4.5" />
          </IconButton>
          <TextButton
            onClick={() => {
              setSelectedId(null);
              onReshuffle();
            }}
          >
            <Shuffle className="size-4" />
            Shuffle
          </TextButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team, index) => {
          const accent = teamColor(index);
          const isTarget = selectedId !== null && team.id !== selectedTeamId;

          return (
            <section
              key={team.id}
              className={cn(
                "rounded-2xl bg-white/3 p-4 ring-1 transition",
                isTarget ? "ring-violet-500/50" : "ring-white/6",
              )}
            >
              <header className="flex items-center gap-2.5">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: accent }}
                />
                <input
                  value={team.name}
                  aria-label="Team name"
                  onChange={(event) =>
                    onRename(renameTeam(teams, team.id, event.target.value))
                  }
                  className="min-w-0 flex-1 bg-transparent font-semibold text-text-primary outline-none"
                  style={{ fontFamily: "var(--font-display)" }}
                />
                <span className="text-xs text-text-muted tabular-nums">
                  {team.playerIds.length + (team.keeperId ? 1 : 0)}
                </span>
              </header>

              <label className="relative mt-3 flex items-center gap-2 text-sm">
                <span aria-hidden>🧤</span>
                <span
                  className={
                    team.keeperId ? "text-gold-soft" : "text-text-muted"
                  }
                >
                  {team.keeperId ? nameOf(team.keeperId) : "No keeper"}
                </span>
                {keeperOptions.length > 0 && (
                  <>
                    <ChevronDown className="size-3.5 text-text-muted" />
                    <select
                      aria-label={`${team.name} keeper`}
                      value={team.keeperId ?? ""}
                      onChange={(event) =>
                        onChange(
                          setKeeper(teams, team.id, event.target.value || null),
                        )
                      }
                      className="absolute inset-0 cursor-pointer opacity-0"
                    >
                      <option value="">No keeper</option>
                      {keeperOptions.map((keeper) => (
                        <option key={keeper.id} value={keeper.id}>
                          {keeper.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </label>

              <ul className="-mx-2 mt-2">
                {team.playerIds.map((playerId) => (
                  <li key={playerId}>
                    <button
                      type="button"
                      onClick={() => handlePlayerTap(playerId, team.id)}
                      className={cn(
                        "w-full rounded-xl px-2 py-2.5 text-left text-[15px] transition",
                        playerId === selectedId
                          ? "bg-violet-500/25 text-white"
                          : "text-text-primary hover:bg-white/5",
                      )}
                    >
                      {nameOf(playerId)}
                    </button>
                  </li>
                ))}
              </ul>

              {isTarget && (
                <button
                  type="button"
                  onClick={() => handleMoveHere(team.id)}
                  className="mt-2 w-full rounded-xl border border-dashed border-violet-500/50 py-2.5 text-sm text-violet-300 transition hover:bg-violet-500/10"
                >
                  Move here
                </button>
              )}
            </section>
          );
        })}
      </div>

      <BottomBar>
        {selectedId ? (
          <>
            <p className="min-w-0 flex-1 text-sm text-text-secondary">
              Tap a player to swap with{" "}
              <span className="text-text-primary">{nameOf(selectedId)}</span>
            </p>
            <IconButton aria-label="Cancel" onClick={() => setSelectedId(null)}>
              <X className="size-5" />
            </IconButton>
          </>
        ) : (
          <PrimaryButton className="flex-1" onClick={onConfirm}>
            Done
          </PrimaryButton>
        )}
      </BottomBar>
    </div>
  );
}
