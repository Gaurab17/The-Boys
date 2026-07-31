import type { Poll, Vote, UserProfile, Team } from "@/types/database";
import type { Position } from "@/lib/mock-data";

// ── Date helpers ──────────────────────────────────────────────────────────────

const MONTHS_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function parseDateUTC(dateStr: string): Date {
  // dateStr is YYYY-MM-DD
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}

export function formatLongDate(dateStr: string): string {
  const d = parseDateUTC(dateStr);
  return `${MONTHS_LONG[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function formatShortDate(dateStr: string): string {
  const d = parseDateUTC(dateStr);
  const month = MONTHS_SHORT[d.getUTCMonth()]!;
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${month} ${day}`;
}

export function getDayNumber(dateStr: string): string {
  return String(parseDateUTC(dateStr).getUTCDate()).padStart(2, "0");
}

export function getMonthShort(dateStr: string): string {
  return MONTHS_SHORT[parseDateUTC(dateStr).getUTCMonth()]!;
}

export function getDayOfWeek(dateStr: string): string {
  return DAYS[parseDateUTC(dateStr).getUTCDay()]!;
}

export function getDateGroup(dateStr: string): "today" | "this_week" | "later" {
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const target = parseDateUTC(dateStr);
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays <= 0) return "today";
  if (diffDays <= 7) return "this_week";
  return "later";
}

export function timeUntil(isoString: string): string {
  const diff = new Date(isoString).getTime() - Date.now();
  if (diff <= 0) return "Closed";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) return `${Math.floor(hours / 24)} days`;
  if (hours > 0) return `${hours} hour${hours !== 1 ? "s" : ""}`;
  return `${minutes} min`;
}

export function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatTime(time: string | null): string {
  if (!time) return "TBD";
  return time.slice(0, 5); // "07:00" from "07:00:00"
}

// ── Text helpers ──────────────────────────────────────────────────────────────

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── Domain helpers ────────────────────────────────────────────────────────────

export type SessionStatus =
  "voting_open" | "upcoming" | "teams_set" | "completed";

export function getPollStatus(poll: Poll): SessionStatus {
  if (
    !poll.is_active ||
    poll.status === "archived" ||
    poll.status === "cancelled"
  ) {
    return "completed";
  }
  if (new Date(poll.expires_at) < new Date()) return "completed";
  return "voting_open";
}

export function getFeaturedPoll(polls: Poll[]): Poll | null {
  // The "featured" poll is the active, non-expired, most recently futsal-dated one
  const active = polls
    .filter(
      (p) =>
        p.is_active &&
        p.status === "scheduled" &&
        new Date(p.expires_at) > new Date(),
    )
    .sort(
      (a, b) =>
        new Date(a.futsal_date).getTime() - new Date(b.futsal_date).getTime(),
    );
  return active[0] ?? polls[0] ?? null;
}

export interface MappedPlayer {
  id: string;
  name: string;
  initials: string;
  position: Position;
  avatar_url: string | null;
  confirmed: boolean;
}

/** Build the confirmed-players list from votes on a specific poll. */
export function buildConfirmedPlayers(
  pollId: string,
  votes: Vote[],
): MappedPlayer[] {
  const seen = new Set<string>();
  return votes
    .filter((v) => v.poll_id === pollId)
    .reduce<MappedPlayer[]>((acc, v) => {
      if (!seen.has(v.user_id)) {
        seen.add(v.user_id);
        acc.push({
          id: v.user_id,
          name: v.user_name,
          initials: getInitials(v.user_name),
          position: v.position as Position,
          avatar_url: v.user_avatar,
          confirmed: true,
        });
      }
      return acc;
    }, []);
}

export function buildPositionCounts(
  pollId: string,
  votes: Vote[],
): Record<Position, number> {
  const counts: Record<Position, number> = {
    goalkeeper: 0,
    defender: 0,
    midfielder: 0,
    forward: 0,
    flexible: 0,
  };
  votes
    .filter((v) => v.poll_id === pollId)
    .forEach((v) => {
      const pos = v.position as Position;
      counts[pos] = (counts[pos] ?? 0) + 1;
    });
  return counts;
}

export interface TeamPlayer {
  id: string;
  name: string;
  initials: string;
  position: Position;
}

/** Map a stored team's player ID array to full player objects. */
export function mapTeamPlayers(
  playerIds: string[],
  users: UserProfile[],
  votes: Vote[],
  pollId: string,
): TeamPlayer[] {
  return playerIds.map((id) => {
    const user = users.find((u) => u.id === id);
    const vote = votes.find((v) => v.poll_id === pollId && v.user_id === id);
    const name = user?.name ?? vote?.user_name ?? "Player";
    return {
      id,
      name,
      initials: getInitials(name),
      position: (vote?.position ?? user?.position ?? "flexible") as Position,
    };
  });
}

export interface ActivityItem {
  id: string;
  player: string;
  initials: string;
  action: string;
  time: string;
  type: "confirmed" | "position" | "maybe" | "system";
}

/** Derive an activity stream from recent votes. */
export function buildActivityFeed(votes: Vote[]): ActivityItem[] {
  return [...votes]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 8)
    .map((v) => ({
      id: v.id,
      player: v.user_name,
      initials: getInitials(v.user_name),
      action: `selected ${v.position}`,
      time: timeAgo(v.created_at),
      type: "position" as const,
    }));
}

export interface SessionEntry {
  id: string;
  title: string;
  dayNumber: string;
  month: string;
  time: string;
  venue: string;
  confirmedCount: number;
  totalSlots: number;
  status: SessionStatus;
  group: "today" | "this_week" | "later";
}

export function buildSessionEntries(
  polls: Poll[],
  votes: Vote[],
): SessionEntry[] {
  return polls
    .filter((p) => p.deleted_at === null && p.status !== "cancelled")
    .map((poll) => {
      const pollVotes = votes.filter((v) => v.poll_id === poll.id);
      const confirmedCount = new Set(pollVotes.map((v) => v.user_id)).size;
      return {
        id: poll.id,
        title: poll.title,
        dayNumber: getDayNumber(poll.futsal_date),
        month: getMonthShort(poll.futsal_date),
        time: formatTime(poll.start_time),
        venue: poll.venue ?? "TBD",
        confirmedCount,
        totalSlots: 16,
        status: getPollStatus(poll),
        group: getDateGroup(poll.futsal_date),
      };
    })
    .sort(
      (a, b) =>
        parseDateUTC(polls.find((p) => p.id === a.id)!.futsal_date).getTime() -
        parseDateUTC(polls.find((p) => p.id === b.id)!.futsal_date).getTime(),
    );
}
