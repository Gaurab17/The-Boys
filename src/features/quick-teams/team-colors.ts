export const TEAM_COLORS = [
  "#8b5cf6",
  "#d6ad45",
  "#78c69b",
  "#ef6a76",
  "#60a5fa",
  "#fb923c",
  "#2dd4bf",
  "#f472b6",
  "#a3e635",
  "#94a3b8",
] as const;

export function teamColor(index: number): string {
  return TEAM_COLORS[index % TEAM_COLORS.length] ?? TEAM_COLORS[0];
}
