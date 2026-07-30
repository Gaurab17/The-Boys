import { describe, expect, it } from "vitest";

import { createPollSchema, deletePollSchema, voteSchema } from "./poll.schemas";

describe("poll schemas", () => {
  it("accepts a dated poll and normalizes numeric input", () => {
    const result = createPollSchema.parse({
      title: "Friday futsal",
      futsalDate: "2026-08-07",
      startTime: "19:30",
      expiresInHours: "24",
    });
    expect(result.expiresInHours).toBe(24);
  });

  it("rejects malformed IDs and positions", () => {
    expect(deletePollSchema.safeParse({ pollId: "latest" }).success).toBe(
      false,
    );
    expect(
      voteSchema.safeParse({
        pollId: "3f3f2d77-4d64-48e0-8748-0c2dc92044bb",
        position: "striker-rating-10",
      }).success,
    ).toBe(false);
  });
});
