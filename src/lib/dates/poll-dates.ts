import type { Poll } from "@/types/database";

export interface PollDateGroups {
  today: Poll[];
  upcoming: Poll[];
  past: Poll[];
  inactive: Poll[];
}

export function formatDateOnly(value: string, locale = "en-US"): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function getDateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day)
    throw new Error("Unable to resolve application date");
  return `${year}-${month}-${day}`;
}

export function groupPollsByDate(
  polls: readonly Poll[],
  options: { now?: Date; timeZone: string },
): PollDateGroups {
  const today = getDateInTimeZone(options.now ?? new Date(), options.timeZone);
  const groups: PollDateGroups = {
    today: [],
    upcoming: [],
    past: [],
    inactive: [],
  };

  for (const poll of polls) {
    if (poll.status !== "scheduled" || !poll.is_active) {
      groups.inactive.push(poll);
    } else if (poll.futsal_date === today) {
      groups.today.push(poll);
    } else if (poll.futsal_date > today) {
      groups.upcoming.push(poll);
    } else {
      groups.past.push(poll);
    }
  }

  return groups;
}
