"use client";

import { useState } from "react";
import { CalendarDays, Plus, Target } from "lucide-react";

import { CreatePollForm } from "@/components/polls/CreatePollForm";
import { PollCard } from "@/components/polls/PollCard";
import { TeamManager } from "@/components/teams/TeamManager";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveTeamsAction } from "@/features/teams/actions/team.actions";
import {
  generateTeams,
  type GeneratedTeam,
  type TeamParticipant,
} from "@/features/team-generation/services/generate-teams";
import { groupPollsByDate } from "@/lib/dates/poll-dates";
import { publicEnv } from "@/lib/env/public";
import type { Poll, Team, UserProfile, Vote } from "@/types/database";

import { removePollFromState, selectPollById } from "../utils/poll-selection";

interface PollDashboardProps {
  initialPolls: Poll[];
  initialTeams: Team[];
  initialVotes: Vote[];
  currentUser: UserProfile;
  users: UserProfile[];
}

function participantsFor(
  votes: readonly Vote[],
  users: readonly UserProfile[],
) {
  return votes.flatMap<TeamParticipant>((vote) => {
    const user = users.find(({ id }) => id === vote.user_id);
    if (!user) return [];
    return [
      {
        id: user.id,
        name: user.name || vote.user_name,
        email: user.email,
        position: vote.position,
        avatar_url: vote.user_avatar ?? user.avatar_url,
      },
    ];
  });
}

function hydrateTeams(
  rows: readonly Team[],
  participants: readonly TeamParticipant[],
): GeneratedTeam[] {
  return rows.map((team) => ({
    id: team.id,
    name: team.team_name,
    formation: "1-2-2",
    players: team.players.flatMap((id) => {
      const player = participants.find((participant) => participant.id === id);
      return player ? [player] : [];
    }),
  }));
}

export function PollDashboard({
  initialPolls,
  initialTeams,
  initialVotes,
  currentUser,
  users,
}: PollDashboardProps) {
  const [polls, setPolls] = useState(initialPolls);
  const [votes, setVotes] = useState(initialVotes);
  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);
  const [displayedTeams, setDisplayedTeams] = useState<GeneratedTeam[]>([]);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [teamError, setTeamError] = useState("");
  const selectedPoll = selectPollById(polls, selectedPollId);
  const groups = groupPollsByDate(polls, {
    timeZone: publicEnv.NEXT_PUBLIC_APP_TIME_ZONE,
  });

  const openTeams = (poll: Poll, allVotes = votes) => {
    const pollVotes = allVotes.filter((vote) => vote.poll_id === poll.id);
    const participants = participantsFor(pollVotes, users);
    const savedTeams = hydrateTeams(
      initialTeams.filter((team) => team.poll_id === poll.id),
      participants,
    );
    setDisplayedTeams(
      savedTeams.length > 0
        ? savedTeams
        : pollVotes.length >= 10
          ? generateTeams(participants)
          : [],
    );
    setSelectedPollId(poll.id);
    setTeamError("");
  };

  const handleVoteSaved = (vote: Vote) => {
    const nextVotes = [
      ...votes.filter(
        (current) =>
          current.poll_id !== vote.poll_id || current.user_id !== vote.user_id,
      ),
      vote,
    ];
    setVotes(nextVotes);
    if (selectedPoll?.id === vote.poll_id) openTeams(selectedPoll, nextVotes);
  };

  const handleVoteRemoved = (pollId: string) => {
    const nextVotes = votes.filter(
      (vote) => vote.poll_id !== pollId || vote.user_id !== currentUser.id,
    );
    setVotes(nextVotes);
    if (selectedPoll?.id === pollId) openTeams(selectedPoll, nextVotes);
  };

  const handleDeleted = (pollId: string) => {
    const next = removePollFromState(polls, pollId, selectedPollId);
    setPolls(next.polls);
    setSelectedPollId(next.selectedPollId);
    setVotes((current) => current.filter((vote) => vote.poll_id !== pollId));
    setDisplayedTeams([]);
  };

  const handleTeamsUpdate = async (updatedTeams: GeneratedTeam[]) => {
    if (!selectedPoll) return;
    setDisplayedTeams(updatedTeams);
    const result = await saveTeamsAction({
      pollId: selectedPoll.id,
      teams: updatedTeams.map((team) => ({
        name: team.name,
        playerIds: team.players.map(({ id }) => id),
      })),
    });
    setTeamError(result.success ? "" : result.error.message);
  };

  const sections = [
    { title: "Today", polls: groups.today },
    { title: "Upcoming", polls: groups.upcoming },
    { title: "Past", polls: groups.past },
    { title: "Cancelled & archived", polls: groups.inactive },
  ];

  if (selectedPoll) {
    return (
      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Teams for</p>
            <h1 className="text-2xl font-bold text-slate-900">
              {selectedPoll.title}
            </h1>
          </div>
          <Button variant="outline" onClick={() => setSelectedPollId(null)}>
            ← Back to polls
          </Button>
        </div>
        {teamError && (
          <p role="alert" className="text-sm text-red-600">
            {teamError}
          </p>
        )}
        <TeamManager
          teams={displayedTeams}
          onTeamsUpdate={handleTeamsUpdate}
          currentUser={currentUser}
          loading={false}
        />
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Futsal Sessions
          </h1>
          <p className="mt-1 text-slate-500">
            Vote for your position and let the app handle fair team generation.
          </p>
        </div>
        {currentUser.role === "ADMIN" && (
          <Button
            onClick={() => setShowCreatePoll(true)}
            className="bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="size-4" />
            New poll
          </Button>
        )}
      </header>

      {polls.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-16">
            <div className="flex size-14 items-center justify-center rounded-full bg-slate-100">
              <Target className="size-7 text-slate-400" />
            </div>
            <h2 className="mt-4 font-semibold text-slate-900">
              No sessions yet
            </h2>
            <p className="mt-1 max-w-sm text-center text-sm text-slate-500">
              {currentUser.role === "ADMIN"
                ? "Create a new poll to start collecting positions for the next futsal session."
                : "An admin will create the next session. Check back soon!"}
            </p>
          </CardContent>
        </Card>
      ) : (
        sections.map((section) =>
          section.polls.length > 0 ? (
            <div key={section.title} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="size-5 text-emerald-600" />
                <h2 className="text-base font-semibold text-slate-800">
                  {section.title}
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {section.polls.length}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                {section.polls.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    votes={votes.filter((vote) => vote.poll_id === poll.id)}
                    currentUser={currentUser}
                    onVoteSaved={handleVoteSaved}
                    onVoteRemoved={handleVoteRemoved}
                    onDeleted={handleDeleted}
                    onViewTeams={() => openTeams(poll)}
                  />
                ))}
              </div>
            </div>
          ) : null,
        )
      )}

      <Dialog open={showCreatePoll} onOpenChange={setShowCreatePoll}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create a futsal poll</DialogTitle>
            <DialogDescription>
              Set the session details and start collecting positions.
            </DialogDescription>
          </DialogHeader>
          <CreatePollForm
            onPollCreated={(poll) => {
              setPolls((current) => [poll, ...current]);
              setShowCreatePoll(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
