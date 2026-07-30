import type { Poll } from "@/types/database";

export function selectPollById(polls: readonly Poll[], pollId: string | null) {
  if (!pollId) return null;
  return polls.find((poll) => poll.id === pollId) ?? null;
}

export function removePollFromState(
  polls: readonly Poll[],
  deletedPollId: string,
  selectedPollId: string | null,
) {
  return {
    polls: polls.filter((poll) => poll.id !== deletedPollId),
    selectedPollId: selectedPollId === deletedPollId ? null : selectedPollId,
  };
}
