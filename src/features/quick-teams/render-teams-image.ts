import { teamColor } from "./team-colors";

export interface TeamsImageTeam {
  name: string;
  keeper: string | null;
  /** Names of other teams this keeper also plays for. */
  keeperAlsoFor: string[];
  players: string[];
}

export interface TeamsImageInput {
  title: string;
  teams: TeamsImageTeam[];
}

const WIDTH = 1080;
const PAD = 56;
const GAP = 28;
const CARD_HEADER = 88;
const ROW = 58;
const CARD_PAD = 20;

const COLORS = {
  background: "#0b0a0d",
  card: "#16131b",
  cardBorder: "rgba(255,255,255,0.08)",
  text: "#f7f5f8",
  muted: "#a8a3ad",
  faint: "#6f6975",
  gold: "#d6ad45",
};

function cssFont(variable: string, fallback: string) {
  const value = getComputedStyle(document.body)
    .getPropertyValue(variable)
    .trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > max) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

export async function renderTeamsImage(input: TeamsImageInput): Promise<Blob> {
  await document.fonts?.ready;

  const display = cssFont("--font-space-grotesk", "system-ui, sans-serif");
  const body = cssFont("--font-inter", "system-ui, sans-serif");

  const columns = input.teams.length > 1 ? 2 : 1;
  const cardWidth = (WIDTH - PAD * 2 - GAP * (columns - 1)) / columns;
  const maxRows = Math.max(
    1,
    ...input.teams.map((team) => team.players.length + 1),
  );
  const cardHeight = CARD_HEADER + maxRows * ROW + CARD_PAD;
  const gridRows = Math.ceil(input.teams.length / columns);
  const headerHeight = 220;
  const footerHeight = 90;
  const height =
    headerHeight + gridRows * cardHeight + (gridRows - 1) * GAP + footerHeight;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.scale(scale, scale);
  ctx.textBaseline = "middle";

  // Background with a soft purple glow at the top.
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, height);
  const glow = ctx.createRadialGradient(
    WIDTH / 2,
    -80,
    40,
    WIDTH / 2,
    -80,
    700,
  );
  glow.addColorStop(0, "rgba(139,92,246,0.35)");
  glow.addColorStop(1, "rgba(139,92,246,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, 600);

  // Header.
  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 20px ${body}`;
  ctx.fillText("THE BOYS · TEAM SHEET", PAD, 78);
  ctx.fillStyle = COLORS.text;
  ctx.font = `800 58px ${display}`;
  ctx.fillText(fitText(ctx, input.title, WIDTH - PAD * 2), PAD, 136);
  const playerCount = new Set(
    input.teams.flatMap((team) => [
      ...team.players,
      ...(team.keeper ? [team.keeper] : []),
    ]),
  ).size;
  ctx.fillStyle = COLORS.muted;
  ctx.font = `500 24px ${body}`;
  ctx.fillText(
    `${input.teams.length} teams · ${playerCount} players`,
    PAD,
    186,
  );

  input.teams.forEach((team, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = PAD + col * (cardWidth + GAP);
    const y = headerHeight + row * (cardHeight + GAP);
    const accent = teamColor(index);

    ctx.fillStyle = COLORS.card;
    ctx.strokeStyle = COLORS.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cardWidth, cardHeight, 24);
    ctx.fill();
    ctx.stroke();

    // Accent bar + team name.
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(x, y, cardWidth, 8, [24, 24, 0, 0]);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 36, y + 50, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.text;
    ctx.font = `800 32px ${display}`;
    ctx.fillText(fitText(ctx, team.name, cardWidth - 140), x + 60, y + 50);
    ctx.fillStyle = COLORS.faint;
    ctx.font = `600 20px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(
      `${team.players.length + (team.keeper ? 1 : 0)}`,
      x + cardWidth - 28,
      y + 50,
    );
    ctx.textAlign = "left";

    let rowY = y + CARD_HEADER + ROW / 2 - 6;

    // Keeper row.
    const badgeWidth = 50;
    ctx.fillStyle = team.keeper ? accent : "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.roundRect(x + 24, rowY - 16, badgeWidth, 32, 8);
    ctx.fill();
    ctx.fillStyle = team.keeper ? COLORS.background : COLORS.muted;
    ctx.font = `800 17px ${body}`;
    ctx.textAlign = "center";
    ctx.fillText("GK", x + 24 + badgeWidth / 2, rowY + 1);
    ctx.textAlign = "left";
    ctx.fillStyle = team.keeper ? COLORS.text : COLORS.faint;
    ctx.font = `${team.keeper ? 700 : 500} 26px ${body}`;
    const keeperLabel = team.keeper ?? "Rotating keeper";
    const keeperMax = cardWidth - badgeWidth - 70;
    ctx.fillText(fitText(ctx, keeperLabel, keeperMax), x + 90, rowY);
    if (team.keeper && team.keeperAlsoFor.length > 0) {
      const used = ctx.measureText(fitText(ctx, keeperLabel, keeperMax)).width;
      ctx.fillStyle = COLORS.faint;
      ctx.font = `500 18px ${body}`;
      const note = `also ${team.keeperAlsoFor.join(", ")}`;
      const remaining = cardWidth - 90 - used - 40;
      if (remaining > 60) {
        ctx.fillText(
          fitText(ctx, note, remaining),
          x + 90 + used + 12,
          rowY + 2,
        );
      }
    }

    // Outfield players.
    team.players.forEach((name) => {
      rowY += ROW;
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 24, rowY - ROW / 2);
      ctx.lineTo(x + cardWidth - 24, rowY - ROW / 2);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(x + 49, rowY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.text;
      ctx.font = `500 26px ${body}`;
      ctx.fillText(fitText(ctx, name, cardWidth - 120), x + 90, rowY);
    });
  });

  ctx.fillStyle = COLORS.faint;
  ctx.font = `500 18px ${body}`;
  ctx.textAlign = "center";
  ctx.fillText("Made with The Boys", WIDTH / 2, height - footerHeight / 2);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create image.")),
      "image/png",
    );
  });
}

export type ShareOutcome = "shared" | "downloaded" | "cancelled";

/** Opens the phone's share sheet when possible, otherwise downloads the PNG. */
export async function shareOrDownloadImage(
  blob: Blob,
  filename: string,
  title: string,
): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
      // Fall through to a download when sharing fails for another reason.
    }
  }
  downloadImage(blob, filename);
  return "downloaded";
}

export function downloadImage(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
