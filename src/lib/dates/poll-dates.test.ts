import { describe, expect, it } from "vitest";

import type { Poll } from "../../types/database";
import { getDateInTimeZone, groupPollsByDate } from "./poll-dates";

function poll(
  id: string,
  futsalDate: string,
  status: Poll["status"] = "scheduled",
): Poll {
  return {
    id,
    title: id,
    description: null,
    created_by: "creator",
    is_active: true,
    created_at: "2026-07-30T00:00:00.000Z",
    updated_at: "2026-07-30T00:00:00.000Z",
    expires_at: "2026-08-01T00:00:00.000Z",
    futsal_date: futsalDate,
    start_time: null,
    venue: null,
    status,
    deleted_at: null,
    deleted_by: null,
  };
}

describe("poll dates", () => {
  it("resolves date boundaries in the selected timezone", () => {
    const instant = new Date("2026-08-01T01:00:00.000Z");
    expect(getDateInTimeZone(instant, "UTC")).toBe("2026-08-01");
    expect(getDateInTimeZone(instant, "America/Los_Angeles")).toBe(
      "2026-07-31",
    );
  });

  it("groups today, upcoming, past, and inactive polls without formatted comparisons", () => {
    const groups = groupPollsByDate(
      [
        poll("today", "2026-07-31"),
        poll("future", "2026-08-02"),
        poll("past", "2026-07-20"),
        poll("cancelled", "2026-08-03", "cancelled"),
      ],
      { now: new Date("2026-07-31T12:00:00.000Z"), timeZone: "UTC" },
    );
    expect(groups.today.map(({ id }) => id)).toEqual(["today"]);
    expect(groups.upcoming.map(({ id }) => id)).toEqual(["future"]);
    expect(groups.past.map(({ id }) => id)).toEqual(["past"]);
    expect(groups.inactive.map(({ id }) => id)).toEqual(["cancelled"]);
  });
});
