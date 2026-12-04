import { describe, expect, it } from "vitest";

import { buildTeams, suggestTeamCount, type QuickPlayer } from "./build-teams";
import { cleanOcrText, pickNameLines, type OcrLine } from "./ocr-cleanup";
import { isPollHeading, parseNames } from "./parse-names";
import { movePlayer, sharedKeeperTeams, swapPlayers } from "./team-edits";

function roster(outfield: number, keepers: number): QuickPlayer[] {
  return [
    ...Array.from({ length: keepers }, (_, index) => ({
      id: `gk-${index}`,
      name: `Keeper ${index}`,
      isKeeper: true,
    })),
    ...Array.from({ length: outfield }, (_, index) => ({
      id: `p-${index}`,
      name: `Player ${index}`,
      isKeeper: false,
    })),
  ];
}

function seeded(seed = 1) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

describe("parseNames", () => {
  it("strips numbering, bullets, emojis and duplicates", () => {
    const parsed = parseNames(
      "1. Gaurab\n2) Ram 🔥\n\n- Shyam\n• hari\nGAURAB\n3.  Sita  Kumari \n12",
    );
    expect(parsed.map((p) => p.name)).toEqual([
      "Gaurab",
      "Ram",
      "Shyam",
      "hari",
      "Sita Kumari",
    ]);
  });

  it("detects keeper markers", () => {
    const parsed = parseNames("Ram (GK)\nShyam 🧤\nHari gk\nGopal\nKeeper Bob");
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Ram", true],
      ["Shyam", true],
      ["Hari", true],
      ["Gopal", false],
      ["Keeper Bob", false],
    ]);
  });

  it("accepts comma separated names", () => {
    expect(parseNames("Ram, Shyam; Hari").map((p) => p.name)).toEqual([
      "Ram",
      "Shyam",
      "Hari",
    ]);
  });
});

describe("parseNames with poll headings", () => {
  it("marks names under a keeper option and skips not-playing votes", () => {
    const parsed = parseNames(
      [
        "Playing (6 votes)",
        "Ram",
        "Shyam",
        "Hari",
        "",
        "Keeper · 2 votes",
        "Rohit",
        "Manish",
        "",
        "Not playing",
        "Bikash",
        "Maybe:",
        "Nabin",
      ].join("\n"),
    );
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Ram", false],
      ["Shyam", false],
      ["Hari", false],
      ["Rohit", true],
      ["Manish", true],
    ]);
  });

  it("handles headings with names on the same line", () => {
    const parsed = parseNames("Players: Ram, Shyam\nGK: Rohit, Manish");
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Ram", false],
      ["Shyam", false],
      ["Rohit", true],
      ["Manish", true],
    ]);
  });

  it("treats someone who voted both ways as a keeper once", () => {
    const parsed = parseNames("Playing\nRohit\nRam\nKeeper\nrohit");
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Rohit", true],
      ["Ram", false],
    ]);
  });

  it("does not treat a name followed by a colon as a heading", () => {
    const parsed = parseNames("Keepers\nRohit\nRam:");
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Rohit", true],
      ["Ram", true],
    ]);
  });

  it("drops the poll question above a Playing heading", () => {
    const parsed = parseNames(
      "Who's in for Friday futsal?\nPlaying\nRam\nKeeper\nRohit",
    );
    expect(parsed.map((p) => p.name)).toEqual(["Ram", "Rohit"]);
  });

  it("keeps plain names listed above a Keeper heading", () => {
    const parsed = parseNames("Ram\nShyam\nKeeper\nRohit");
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Ram", false],
      ["Shyam", false],
      ["Rohit", true],
    ]);
  });

  it("drops lines mentioning the poll", () => {
    expect(parseNames("Futsal Friday poll\nRam").map((p) => p.name)).toEqual([
      "Ram",
    ]);
  });

  it("ignores vote noise lines", () => {
    expect(
      parseNames("Ram\n12 votes\nSee votes\nShyam").map((p) => p.name),
    ).toEqual(["Ram", "Shyam"]);
  });
});

describe("suggestTeamCount", () => {
  it("uses four outfield players per team when keepers are marked", () => {
    expect(suggestTeamCount(roster(20, 2))).toBe(5);
    expect(suggestTeamCount(roster(21, 2))).toBe(6);
  });

  it("uses five per team when no keepers are marked", () => {
    expect(suggestTeamCount(roster(20, 0))).toBe(4);
    expect(suggestTeamCount(roster(3, 0))).toBe(2);
  });
});

describe("buildTeams", () => {
  it("places every outfield player exactly once with sizes within one", () => {
    const teams = buildTeams(roster(21, 2), 6, seeded());
    const ids = teams.flatMap((team) => team.playerIds);
    expect(ids).toHaveLength(21);
    expect(new Set(ids).size).toBe(21);
    const sizes = teams.map((team) => team.playerIds.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(sizes.every((size) => size === 3 || size === 4)).toBe(true);
  });

  it("shares keepers when there are fewer keepers than teams", () => {
    const teams = buildTeams(roster(20, 2), 5, seeded());
    expect(teams.every((team) => team.keeperId?.startsWith("gk-"))).toBe(true);
    expect(new Set(teams.map((team) => team.keeperId)).size).toBe(2);
    expect(teams.flatMap((team) => team.playerIds)).not.toContain("gk-0");
  });

  it("moves surplus keepers into outfield", () => {
    const teams = buildTeams(roster(8, 3), 2, seeded());
    const outfield = teams.flatMap((team) => team.playerIds);
    expect(outfield).toHaveLength(9);
    expect(teams.map((team) => team.keeperId)).not.toContain(null);
  });

  it("leaves keeper empty when nobody is marked", () => {
    const teams = buildTeams(roster(10, 0), 2, seeded());
    expect(teams.map((team) => team.keeperId)).toEqual([null, null]);
  });
});

describe("team edits", () => {
  const teams = buildTeams(roster(8, 1), 2, seeded());
  const [first, second] = teams;
  const a = first!.playerIds[0]!;
  const b = second!.playerIds[0]!;

  it("moves a player to another team", () => {
    const moved = movePlayer(teams, a, second!.id);
    expect(moved[0]!.playerIds).not.toContain(a);
    expect(moved[1]!.playerIds).toContain(a);
    expect(teams[0]!.playerIds).toContain(a);
  });

  it("swaps two players across teams", () => {
    const swapped = swapPlayers(teams, a, b);
    expect(swapped[0]!.playerIds[0]).toBe(b);
    expect(swapped[1]!.playerIds[0]).toBe(a);
  });

  it("lists teams sharing a keeper", () => {
    expect(sharedKeeperTeams(teams, first!).map((t) => t.id)).toEqual([
      second!.id,
    ]);
  });
});

describe("cleanOcrText", () => {
  it("keeps names and headings, drops screenshot noise", () => {
    const raw = [
      "9:41 4 LTE",
      "< Back Votes",
      "Who is coming for futsal this Friday night?",
      "Playing 12 votes",
      "@ Gaurab Shrestha",
      "© Ram",
      "Shyam ✓",
      "Keeper (2 votes)",
      "& Rohit",
      "|||| ~~",
      "Close",
    ].join("\n");
    expect(cleanOcrText(raw).split("\n")).toEqual([
      "Playing 12 votes",
      "Gaurab Shrestha",
      "Ram",
      "Shyam",
      "Keeper 2 votes",
      "Rohit",
    ]);
  });

  it("strips avatar glyphs read as letters but keeps KC", () => {
    const raw =
      "(a Sita Kumari\nee Suman\nFc Rojan\n(4 Sujan\ne Kiran\nKC Ram\nLTE nnn";
    expect(cleanOcrText(raw).split("\n")).toEqual([
      "Sita Kumari",
      "Suman",
      "Rojan",
      "Sujan",
      "Kiran",
      "KC Ram",
    ]);
  });

  it("feeds headings into the parser", () => {
    const parsed = parseNames(
      cleanOcrText("Playing 3 votes\n@ Ram\nKeeper 1 vote\n© Rohit"),
    );
    expect(parsed.map((p) => [p.name, p.keeperHint])).toEqual([
      ["Ram", false],
      ["Rohit", true],
    ]);
  });
});

describe("pickNameLines", () => {
  function line(text: string, y0: number, x0: number): OcrLine {
    let x = x0;
    return {
      text,
      y0,
      words: text.split(" ").map((word) => {
        const entry = { text: word, x0: x };
        x += word.length * 20 + 10;
        return entry;
      }),
    };
  }

  it("keeps the aligned name column and headings, drops the title", () => {
    const lines = [
      line("Futsal Friday", 40, 48),
      line("The Boys", 10, 400),
      line("Playing 3 votes", 90, 48),
      line("@ Ram", 130, 118),
      line("Shyam", 170, 150),
      line("Hari Bahadur", 210, 152),
      line("Keeper 1 vote", 250, 48),
      line("Rohit", 290, 149),
    ];
    expect(pickNameLines(lines, isPollHeading, 20).split("\n")).toEqual([
      "Playing 3 votes",
      "Ram",
      "Shyam",
      "Hari Bahadur",
      "Keeper 1 vote",
      "Rohit",
    ]);
  });

  it("keeps everything when there is only one name", () => {
    const lines = [line("Ram", 10, 150)];
    expect(pickNameLines(lines, isPollHeading, 20)).toBe("Ram");
  });
});
