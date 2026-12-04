"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, Share2 } from "lucide-react";

import type { QuickPlayer, QuickTeam } from "../build-teams";
import {
  downloadImage,
  renderTeamsImage,
  shareOrDownloadImage,
  type TeamsImageInput,
} from "../render-teams-image";
import { sharedKeeperTeams } from "../team-edits";
import { BottomBar, IconButton, PrimaryButton, TextButton } from "./controls";

interface ConfirmedStepProps {
  title: string;
  players: QuickPlayer[];
  teams: QuickTeam[];
  onTitleChange: (title: string) => void;
  onEdit: () => void;
  onNewSession: () => void;
}

interface RenderedImage {
  blob: Blob;
  url: string;
}

function fileNameFor(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "teams"}.png`;
}

export function ConfirmedStep({
  title,
  players,
  teams,
  onTitleChange,
  onEdit,
  onNewSession,
}: ConfirmedStepProps) {
  const [image, setImage] = useState<RenderedImage | null>(null);
  const [error, setError] = useState("");

  const imageInput = useMemo<TeamsImageInput>(() => {
    const nameOf = new Map(players.map((player) => [player.id, player.name]));
    return {
      title: title.trim() || "Teams",
      teams: teams.map((team) => ({
        name: team.name,
        keeper: team.keeperId ? (nameOf.get(team.keeperId) ?? null) : null,
        keeperAlsoFor: sharedKeeperTeams(teams, team).map(
          (other) => other.name,
        ),
        players: team.playerIds.map((id) => nameOf.get(id) ?? id),
      })),
    };
  }, [title, players, teams]);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    // Debounce so typing the title doesn't redraw on every key.
    const timer = setTimeout(() => {
      renderTeamsImage(imageInput)
        .then((blob) => {
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          setImage({ blob, url });
        })
        .catch((cause: unknown) => {
          if (cancelled) return;
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not create the image.",
          );
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageInput]);

  const fileName = fileNameFor(title);

  return (
    <div className="pb-28">
      <div className="mb-4 flex items-center justify-between">
        <IconButton aria-label="Edit teams" onClick={onEdit}>
          <ArrowLeft className="size-5" />
        </IconButton>
        <TextButton onClick={onNewSession}>New session</TextButton>
      </div>

      <input
        value={title}
        maxLength={80}
        aria-label="Title on the image"
        onChange={(event) => onTitleChange(event.target.value)}
        className="mb-4 w-full rounded-xl bg-transparent px-1 py-1 text-xl font-bold text-text-primary outline-none focus:bg-white/3"
        style={{ fontFamily: "var(--font-display)" }}
      />

      <div className="overflow-hidden rounded-2xl ring-1 ring-white/6">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob URL
          <img
            src={image.url}
            alt={`Team sheet: ${title}`}
            className="w-full"
          />
        ) : (
          <div className="flex h-80 items-center justify-center text-sm text-text-muted">
            {error || "Drawing…"}
          </div>
        )}
      </div>

      <BottomBar>
        <IconButton
          aria-label="Download image"
          disabled={!image}
          onClick={() => image && downloadImage(image.blob, fileName)}
          className="size-12"
        >
          <Download className="size-5" />
        </IconButton>
        <PrimaryButton
          className="flex-1"
          disabled={!image}
          onClick={() =>
            image && void shareOrDownloadImage(image.blob, fileName, title)
          }
        >
          <Share2 className="size-4" />
          Share
        </PrimaryButton>
      </BottomBar>
    </div>
  );
}
