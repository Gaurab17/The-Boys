// Text that shows up in Messenger/phone screenshots but is never a name.
const UI_NOISE =
  /^(?:votes?|\d+\s*votes?|close|done|cancel|back|search|see all|see votes|view votes|add option|change vote|messenger|chats?|active now|people|poll|results?|options?|share|reply|like|send|edit|more|lte|[345]g|wi-?fi|am|pm|you)$/iu;

const MAX_WORDS = 5;
const MIN_LETTER_RATIO = 0.7;

// Status bar: carrier, network and battery text.
const STATUS_BAR = /(?:^|\s)(?:lte|[345]g|wi-?fi|\d{1,2}:\d{2})(?:\s|$)/iu;

/**
 * Avatars are often read as one or two junk letters before the name
 * ("ee Suman", "Fc Rojan"). Drop them, but keep two-capital tokens like "KC".
 */
function stripAvatarNoise(line: string) {
  const words = line.split(" ");
  while (words.length > 1) {
    const first = words[0] ?? "";
    const junk =
      first.length === 1 || (first.length === 2 && !/^\p{Lu}{2}$/u.test(first));
    if (!junk) break;
    words.shift();
  }
  return words.join(" ");
}

function letterCount(text: string) {
  return text.match(/\p{L}/gu)?.length ?? 0;
}

/** Cleans one OCR line; returns null when it can't be a name or heading. */
export function cleanOcrLine(raw: string): string | null {
  if (STATUS_BAR.test(raw)) return null;
  const line = stripAvatarNoise(
    raw
      .replace(/[|_~=<>{}[\]\\/()@©®&¢«»]+/g, " ")
      .replace(/^[^\p{L}]+/u, "")
      .replace(/[^\p{L})]+$/u, "")
      .replace(/\s+/g, " ")
      .trim(),
  ).replace(/^[^\p{L}]+/u, "");

  const letters = letterCount(line);
  if (letters < 2) return null;
  const visible = line.replace(/\s/g, "").length;
  if (letters / visible < MIN_LETTER_RATIO) return null;
  const words = line.split(" ");
  if (words.length > MAX_WORDS) return null;
  if (UI_NOISE.test(line)) return null;
  // "Back Votes", "Done Share": every word is UI text.
  if (words.every((word) => UI_NOISE.test(word))) return null;
  return line;
}

/**
 * Turns raw OCR text from a poll screenshot into one candidate line per name.
 * Avatar glyphs, status-bar text, vote counts and long sentences (the poll
 * question) are dropped; poll option headings such as "Keeper (2 votes)" are
 * kept so the name parser can use them.
 */
export function cleanOcrText(text: string): string {
  return text
    .split(/\r?\n/)
    .map(cleanOcrLine)
    .filter((line): line is string => line !== null)
    .join("\n");
}

export interface OcrWord {
  text: string;
  x0: number;
}

export interface OcrLine {
  text: string;
  y0: number;
  words: OcrWord[];
}

/**
 * Keeps only the names from a voter-list screenshot. Names in a list all start
 * at the same x (right of the avatar); the poll title, group name and other
 * screen text start elsewhere. Lines in the most common start column are kept,
 * plus poll headings ("Keeper · 2 votes") so sections still work.
 */
export function pickNameLines(
  lines: readonly OcrLine[],
  isHeading: (text: string) => boolean,
  tolerance: number,
): string {
  const candidates = [...lines]
    .sort((first, second) => first.y0 - second.y0)
    .flatMap((line) => {
      const text = cleanOcrLine(line.text);
      if (!text) return [];
      // Where the cleaned text starts: the first word that survived cleanup.
      const firstWord = text.split(" ")[0] ?? "";
      const start =
        line.words.find((word) => word.text.includes(firstWord))?.x0 ??
        line.words[0]?.x0 ??
        0;
      return [{ text, start, heading: isHeading(text) }];
    });

  const names = candidates.filter((line) => !line.heading);
  let column: number | null = null;
  let best = 0;
  for (const name of names) {
    const aligned = names.filter(
      (other) => Math.abs(other.start - name.start) <= tolerance,
    ).length;
    if (aligned > best) {
      best = aligned;
      column = name.start;
    }
  }

  // Too few lines to find a column (e.g. one name): keep everything.
  if (column === null || best < 2) {
    return candidates.map((line) => line.text).join("\n");
  }

  return candidates
    .filter(
      (line) =>
        line.heading || Math.abs(line.start - (column ?? 0)) <= tolerance,
    )
    .map((line) => line.text)
    .join("\n");
}
