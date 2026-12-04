export interface ParsedName {
  /** Stable, case-insensitive key used for de-duplication and remembering keepers. */
  key: string;
  name: string;
  /** True when the paste marked the player as a keeper. */
  keeperHint: boolean;
}

type Section = "players" | "keepers" | "skip";

const MAX_NAME_LENGTH = 40;

// "1.", "2)", "3 -", "#4", bullets, and similar list prefixes.
const LIST_PREFIX = /^\s*(?:#?\d+\s*[.):\-]\s*|#\d+\s+|[-*•·–—]\s*)/u;
const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}️‍]/gu;
// "Ram (GK)", "Ram 🧤", "Ram gk".
const KEEPER_MARKER =
  /(?:🧤|\((?:gk|keeper|goalie)\)|\[(?:gk|keeper|goalie)\]|(?:^|\s|-)(?:gk|keeper|goalie)$)/iu;
// "(3)", "· 3 votes", "- 12 votes" at the end of a poll option line.
const VOTE_COUNT =
  /\s*(?:[·\-–:|]\s*)?[([]?\s*\d+\s*(?:votes?)?\s*[)\]]?\s*$/iu;

const KEEPER_HEADER =
  /^(?:playing\s+)?(?:as\s+)?(?:an?\s+)?(?:keepers?|goal\s?keepers?|goalies?|gks?|keeping|in goal)(?:\s+only)?$/u;
const SKIP_HEADER =
  /^(?:not\s+(?:playing|coming|in|going)|out|can'?t\s+(?:come|make it|play)|no|maybe|unsure|absent|next time)$/u;
const PLAYER_HEADER =
  /^(?:playing|players?|in|i'?m in|coming|yes|going|outfield|field(?: players?)?|playing outfield)$/u;
const NOISE_LINE =
  /^(?:\d+\s+)?(?:votes?|see votes|add option|change vote)$|\bpoll\b/u;

export function nameKey(name: string) {
  return name.toLocaleLowerCase().replace(/\s+/g, " ").trim();
}

function normalizeHeader(text: string) {
  return text
    .replace(LIST_PREFIX, "")
    .replace(EMOJI, " ")
    .replace(VOTE_COUNT, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/:$/, "")
    .trim()
    .toLocaleLowerCase();
}

/** Recognises poll option headings such as "Keeper (3 votes)" or "Not playing". */
function headerSection(text: string, hasColon: boolean): Section | null {
  const header = normalizeHeader(text);
  if (!header) return null;
  if (KEEPER_HEADER.test(header)) return "keepers";
  if (SKIP_HEADER.test(header)) return "skip";
  if (PLAYER_HEADER.test(header)) return "players";
  if (!hasColon || header.split(" ").length > 4) return null;
  if (/\b(?:keepers?|goal\s?keepers?|goalies?|gks?)\b/u.test(header)) {
    return "keepers";
  }
  if (/\b(?:not|out|can'?t|maybe)\b/u.test(header)) return "skip";
  if (/\b(?:playing|players?|coming|going|outfield)\b/u.test(header)) {
    return "players";
  }
  return null;
}

/** True for poll option headings such as "Keeper · 2 votes" or "Playing:". */
export function isPollHeading(text: string) {
  const inline = /^([^:]{1,40}):/u.exec(text);
  if (inline && headerSection(inline[1] ?? "", true)) return true;
  return headerSection(text, false) !== null;
}

function cleanName(text: string): ParsedName | null {
  const withoutPrefix = text.replace(LIST_PREFIX, "");
  const keeperHint = KEEPER_MARKER.test(withoutPrefix);

  const name = withoutPrefix
    .replace(KEEPER_MARKER, " ")
    .replace(EMOJI, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s\-:,.]+|[\s\-:,.]+$/g, "")
    .slice(0, MAX_NAME_LENGTH)
    .trim();

  if (!/\p{L}/u.test(name)) return null;
  if (NOISE_LINE.test(name.toLocaleLowerCase())) return null;

  return { key: nameKey(name), name, keeperHint };
}

/**
 * Turns pasted text into unique player names in paste order. Understands a
 * plain list ("1. Ram"), comma separated names, and poll results grouped under
 * option headings: names under "Keeper"/"GK" become keepers, names under
 * "Not playing"/"Out"/"Maybe" are skipped.
 */
export function parseNames(text: string): ParsedName[] {
  const seen = new Map<string, ParsedName>();
  let section: Section = "players";
  let sawHeader = false;
  const beforeFirstHeader: string[] = [];

  const setSection = (next: Section) => {
    // Text above a leading "Playing" heading is the poll question, not names.
    if (!sawHeader && next === "players") {
      beforeFirstHeader.forEach((key) => seen.delete(key));
    }
    sawHeader = true;
    section = next;
  };

  const add = (raw: string) => {
    const parsed = cleanName(raw);
    if (!parsed || section === "skip") return;
    if (!sawHeader) beforeFirstHeader.push(parsed.key);
    parsed.keeperHint ||= section === "keepers";
    const existing = seen.get(parsed.key);
    if (existing) {
      existing.keeperHint ||= parsed.keeperHint;
      return;
    }
    seen.set(parsed.key, parsed);
  };

  for (const line of text.split(/\r?\n|\r/)) {
    // "Keepers: Ram, Shyam" — a heading and names on one line.
    const inline = /^([^:]{1,40}):\s*(.*)$/u.exec(line);
    const inlineSection = inline ? headerSection(inline[1] ?? "", true) : null;
    if (inline && inlineSection) {
      setSection(inlineSection);
      (inline[2] ?? "").split(/[,;]+/).forEach(add);
      continue;
    }

    const lineSection = headerSection(line, false);
    if (lineSection) {
      setSection(lineSection);
      continue;
    }

    line.split(/[,;]+/).forEach(add);
  }

  return [...seen.values()];
}
