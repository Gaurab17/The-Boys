import { describe, expect, it } from "vitest";

import type { Poll } from "../../../types/database";
import { removePollFromState, selectPollById } from "./poll-selection";

const poll = { id: "poll-1" } as Poll;

describe("poll selection", () => {
  it("selects by stable ID and returns null for missing IDs", () => {
    expect(selectPollById([poll], "poll-1")).toBe(poll);
    expect(selectPollById([poll], "latest")).toBeNull();
  });

  it("removes the final poll and clears its selection", () => {
    expect(removePollFromState([poll], "poll-1", "poll-1")).toEqual({
      polls: [],
      selectedPollId: null,
    });
  });
});
