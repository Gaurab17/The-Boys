"use client";

import { X } from "lucide-react";

import { MAX_TEAMS, MIN_TEAMS, type QuickPlayer } from "../build-teams";
import { BottomBar, PrimaryButton, TeamCountStepper } from "./controls";

const PLACEHOLDER = `Paste names or poll results

Ram
Shyam
Keeper
Rohit`;

interface NamesStepProps {
  rawText: string;
  roster: QuickPlayer[];
  removedCount: number;
  teamCount: number;
  onTextChange: (text: string) => void;
  onToggleKeeper: (player: QuickPlayer) => void;
  onRemove: (player: QuickPlayer) => void;
  onRestoreRemoved: () => void;
  onTeamCountChange: (count: number) => void;
  onGenerate: () => void;
}

export function NamesStep({
  rawText,
  roster,
  removedCount,
  teamCount,
  onTextChange,
  onToggleKeeper,
  onRemove,
  onRestoreRemoved,
  onTeamCountChange,
  onGenerate,
}: NamesStepProps) {
  const keepers = roster.filter((player) => player.isKeeper);
  const outfield = roster.filter((player) => !player.isKeeper);

  return (
    <div className="space-y-6 pb-28">
      <textarea
        value={rawText}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder={PLACEHOLDER}
        rows={roster.length > 0 ? 5 : 10}
        className="w-full resize-none rounded-2xl border border-white/8 bg-white/3 p-4 text-base leading-relaxed text-text-primary outline-none placeholder:text-text-muted focus:border-violet-500/60"
      />

      {roster.length > 0 && (
        <div className="space-y-5">
          {keepers.length > 0 && (
            <ChipGroup
              label="Keepers"
              players={keepers}
              onToggle={onToggleKeeper}
              onRemove={onRemove}
            />
          )}
          <ChipGroup
            label="Players"
            players={outfield}
            onToggle={onToggleKeeper}
            onRemove={onRemove}
          />
          <p className="text-xs text-text-muted">
            Tap a name to switch keeper.
            {removedCount > 0 && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={onRestoreRemoved}
                  className="text-text-secondary underline underline-offset-2"
                >
                  Undo {removedCount} removed
                </button>
              </>
            )}
          </p>
        </div>
      )}

      <BottomBar>
        <TeamCountStepper
          value={teamCount}
          min={MIN_TEAMS}
          max={MAX_TEAMS}
          onChange={onTeamCountChange}
        />
        <PrimaryButton
          className="flex-1"
          disabled={roster.length < 4}
          onClick={onGenerate}
        >
          Make teams
        </PrimaryButton>
      </BottomBar>
    </div>
  );
}

function ChipGroup({
  label,
  players,
  onToggle,
  onRemove,
}: {
  label: string;
  players: QuickPlayer[];
  onToggle: (player: QuickPlayer) => void;
  onRemove: (player: QuickPlayer) => void;
}) {
  return (
    <section>
      <h2 className="mb-2.5 text-xs font-medium text-text-secondary">
        {label} <span className="text-text-muted">{players.length}</span>
      </h2>
      <div className="flex flex-wrap gap-2">
        {players.map((player) => (
          <span
            key={player.id}
            className={
              player.isKeeper
                ? "flex items-center rounded-full bg-gold-primary/15 text-gold-soft"
                : "flex items-center rounded-full bg-white/6 text-text-primary"
            }
          >
            <button
              type="button"
              onClick={() => onToggle(player)}
              className="py-2 pl-3.5 text-sm"
            >
              {player.name}
            </button>
            <button
              type="button"
              aria-label={`Remove ${player.name}`}
              onClick={() => onRemove(player)}
              className="py-2 pr-3 pl-1.5 opacity-40 hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}
