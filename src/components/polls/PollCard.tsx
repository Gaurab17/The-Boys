"use client";

import { useState } from "react";
import { CheckCircle, List, Trash2, Users } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  deletePollAction,
  submitVoteAction,
} from "@/features/polls/actions/poll.actions";
import { formatDateOnly } from "@/lib/dates/poll-dates";
import {
  isPlayerPosition,
  type PlayerPosition,
  type Poll,
  type UserProfile,
  type Vote,
} from "@/types/database";

interface PollCardProps {
  poll: Poll;
  votes: Vote[];
  currentUser: UserProfile;
  onVoteSaved: (vote: Vote) => void;
  onDeleted: (pollId: string) => void;
  onViewTeams: () => void;
}

export function PollCard({
  poll,
  votes,
  currentUser,
  onVoteSaved,
  onDeleted,
  onViewTeams,
}: PollCardProps) {
  const currentVote = votes.find((vote) => vote.user_id === currentUser.id);
  const [selectedPosition, setSelectedPosition] = useState<PlayerPosition | "">(
    currentVote?.position ?? "",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [votersOpen, setVotersOpen] = useState(false);
  const isExpired = new Date(poll.expires_at) < new Date();
  const participantCount = new Set(votes.map((vote) => vote.user_id)).size;

  const handleVote = async () => {
    if (!selectedPosition) return;
    setPending(true);
    setError("");
    const result = await submitVoteAction({
      pollId: poll.id,
      position: selectedPosition,
    });
    setPending(false);
    if (result.success) onVoteSaved(result.data);
    else setError(result.error.message);
  };

  const handleDelete = async () => {
    setPending(true);
    setError("");
    const result = await deletePollAction({ pollId: poll.id });
    setPending(false);
    if (result.success) {
      setDeleteOpen(false);
      onDeleted(result.data.id);
    } else {
      setError(result.error.message);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>{poll.title}</CardTitle>
            <p className="mt-2 text-sm text-gray-500">
              {formatDateOnly(poll.futsal_date)}
              {poll.start_time ? ` at ${poll.start_time.slice(0, 5)}` : ""}
            </p>
            {poll.venue && (
              <p className="text-sm text-gray-500">{poll.venue}</p>
            )}
          </div>
          <Badge variant={isExpired ? "destructive" : "default"}>
            {isExpired ? "Closed" : "Open"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {poll.description && (
          <p className="text-sm text-gray-600">{poll.description}</p>
        )}
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-gray-600">
            <Users className="size-4" />
            {votes.length} votes
          </span>
          {currentVote && (
            <Badge variant="secondary">
              <CheckCircle className="size-3" /> Voted
            </Badge>
          )}
        </div>

        {!isExpired && poll.status === "scheduled" && (
          <div className="space-y-3">
            <Select
              value={selectedPosition}
              onValueChange={(value) =>
                isPlayerPosition(value) && setSelectedPosition(value)
              }
            >
              <SelectTrigger aria-label="Preferred position">
                <SelectValue placeholder="Choose your position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="goalkeeper">Goalkeeper</SelectItem>
                <SelectItem value="defender">Defender</SelectItem>
                <SelectItem value="midfielder">Midfielder</SelectItem>
                <SelectItem value="forward">Forward</SelectItem>
                <SelectItem value="flexible">Flexible</SelectItem>
              </SelectContent>
            </Select>
            <Button
              className="w-full"
              onClick={handleVote}
              disabled={!selectedPosition || pending}
            >
              {pending
                ? "Saving..."
                : currentVote
                  ? "Update vote"
                  : "Submit vote"}
            </Button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Dialog open={votersOpen} onOpenChange={setVotersOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <List className="size-4" />
                Voters
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Voters for {poll.title}</DialogTitle>
                <DialogDescription>
                  Preferred positions for this dated poll.
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {votes.length === 0 ? (
                  <p className="text-sm text-gray-500">No votes yet.</p>
                ) : (
                  votes.map((vote) => (
                    <div
                      key={vote.id}
                      className="flex items-center gap-3 border-b border-gray-100 py-2"
                    >
                      <Avatar className="size-9">
                        <AvatarImage
                          src={vote.user_avatar ?? undefined}
                          alt=""
                        />
                        <AvatarFallback>
                          {vote.user_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex-1 text-sm font-medium">
                        {vote.user_name}
                      </span>
                      <Badge variant="outline" className="capitalize">
                        {vote.position}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={onViewTeams}>
            View teams
          </Button>
        </div>

        {currentUser.role === "ADMIN" && (
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full border-red-200 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="size-4" />
                Delete poll
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete {poll.title}?</DialogTitle>
                <DialogDescription>
                  {formatDateOnly(poll.futsal_date)} · {participantCount}{" "}
                  participants · {votes.length} votes. This removes the poll
                  from normal views but retains its history.
                </DialogDescription>
              </DialogHeader>
              <p className="text-sm font-medium text-red-700">
                This destructive action cannot be undone from the app.
              </p>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={pending}
                >
                  {pending ? "Deleting..." : "Delete poll"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
