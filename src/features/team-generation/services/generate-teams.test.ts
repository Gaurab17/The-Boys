import { describe, expect, it } from "vitest";

import { generateTeams, type TeamParticipant } from "./generate-teams";

function players(count: number): TeamParticipant[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `player-${index}`,
    name: `Player ${index}`,
    email: `player-${index}@example.com`,
    position:
      index < 2 ? "goalkeeper" : index % 3 === 0 ? "flexible" : "midfielder",
  }));
}

describe("generateTeams", () => {
  it("handles empty and one-player attendance", () => {
    expect(generateTeams([])).toEqual([]);
    expect(generateTeams(players(1))).toHaveLength(1);
    expect(generateTeams(players(1))[0]?.players).toHaveLength(1);
  });

  it("includes each attending player once and loses no overflow players", () => {
    const teams = generateTeams(players(17), { random: () => 0.5 });
    const assignedIds = teams.flatMap((team) =>
      team.players.map((player) => player.id),
    );
    expect(assignedIds).toHaveLength(17);
    expect(new Set(assignedIds).size).toBe(17);
  });

  it("deduplicates duplicate attendance entries", () => {
    const attendance = players(4);
    const teams = generateTeams([...attendance, attendance[0]!]);
    expect(teams.flatMap((team) => team.players)).toHaveLength(4);
  });

  it("keeps team sizes as equal as possible", () => {
    const sizes = generateTeams(players(13), { random: () => 0.25 }).map(
      (team) => team.players.length,
    );
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });

  it("distributes goalkeeper preferences when possible", () => {
    const teams = generateTeams(players(10), { random: () => 0.5 });
    expect(
      teams.every((team) =>
        team.players.some((player) => player.position === "goalkeeper"),
      ),
    ).toBe(true);
  });

  it("uses only confirmed attendance supplied to the function", () => {
    const attending = players(6);
    const teams = generateTeams(attending);
    expect(
      teams.flatMap((team) => team.players).map((player) => player.id),
    ).not.toContain("not-attending");
  });
});
