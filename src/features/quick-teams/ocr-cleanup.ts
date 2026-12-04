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

/**
 * Turns raw OCR text from a poll screenshot into one candidate line per name.
 * Avatar glyphs, status-bar text, vote counts and long sentences (the poll
 * question) are dropped; poll option headings such as "Keeper (2 votes)" are
 * kept so the name parser can use them.
 */
export function cleanOcrText(text: string): string {
  return text
    .split(/\r?\n/)
    .filter((line) => !STATUS_BAR.test(line))
    .map((line) =>
      stripAvatarNoise(
        line
          .replace(/[|_~=<>{}[\]\\/()@©®&¢«»]+/g, " ")
          .replace(/^[^\p{L}]+/u, "")
          .replace(/[^\p{L})]+$/u, "")
          .replace(/\s+/g, " ")
          .trim(),
      ).replace(/^[^\p{L}]+/u, ""),
    )
    .filter((line) => {
      const letters = letterCount(line);
      if (letters < 2) return false;
      const visible = line.replace(/\s/g, "").length;
      if (letters / visible < MIN_LETTER_RATIO) return false;
      if (line.split(" ").length > MAX_WORDS) return false;
      if (UI_NOISE.test(line)) return false;
      // "Back Votes", "Done Share": every word is UI text.
      return !line.split(" ").every((word) => UI_NOISE.test(word));
    })
    .join("\n");
}
