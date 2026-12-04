"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

import { MAX_TEAMS, MIN_TEAMS, type QuickPlayer } from "../build-teams";
import { readScreenshots } from "../read-screenshots";
import { BottomBar, PrimaryButton, TeamCountStepper } from "./controls";

const PLACEHOLDER = `Paste names, poll results or a screenshot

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
  /** Adds text read from screenshots to the end of the list. */
  onAppendText: (text: string) => void;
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
  onAppendText,
  onToggleKeeper,
  onRemove,
  onRestoreRemoved,
  onTeamCountChange,
  onGenerate,
}: NamesStepProps) {
  const keepers = roster.filter((player) => player.isKeeper);
  const outfield = roster.filter((player) => !player.isKeeper);
  const fileInput = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState<{ done: number; total: number }>();
  const [readError, setReadError] = useState("");

  const readImages = async (files: Blob[]) => {
    const images = files.filter((file) => file.type.startsWith("image/"));
    if (images.length === 0 || reading) return;
    setReadError("");
    setReading({ done: 0, total: images.length });
    try {
      const text = await readScreenshots(images, (done, total) =>
        setReading({ done, total }),
      );
      if (text) onAppendText(text);
      else setReadError("No names found in that screenshot.");
    } catch {
      setReadError("Couldn't read the screenshot. Check your connection.");
    } finally {
      setReading(undefined);
    }
  };

  return (
    <div className="space-y-6 pb-28">
      <div className="space-y-2">
        <textarea
          value={rawText}
          onChange={(event) => onTextChange(event.target.value)}
          onPaste={(event) => {
            const files = [...event.clipboardData.files];
            if (files.some((file) => file.type.startsWith("image/"))) {
              event.preventDefault();
              void readImages(files);
            }
          }}
          placeholder={PLACEHOLDER}
          rows={roster.length > 0 ? 5 : 8}
          className="w-full resize-none rounded-2xl border border-white/8 bg-white/3 p-4 text-base leading-relaxed text-text-primary outline-none placeholder:text-text-muted focus:border-violet-500/60"
        />
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => {
            void readImages([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={Boolean(reading)}
          onClick={() => fileInput.current?.click()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/12 text-sm text-text-secondary transition hover:border-violet-500/50 hover:text-text-primary disabled:opacity-70"
        >
          {reading ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              {reading.total > 1
                ? `Reading screenshot ${Math.min(reading.done + 1, reading.total)} of ${reading.total}…`
                : "Reading screenshot…"}
            </>
          ) : (
            <>
              <ImagePlus className="size-4" />
              Add screenshots
            </>
          )}
        </button>
        {readError && <p className="text-xs text-danger-mamba">{readError}</p>}
      </div>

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
