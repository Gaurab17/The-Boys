"use client";

import { useState } from "react";
import { CheckCircle, List, Trash2, Users, XCircle } from "lucide-react";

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
  removeVoteAction,
  submitVoteAction,
} from "@/features/polls/actions/poll.actions";
import { formatDateOnly } from "@/lib/dates/poll-dates";
import { canDeleteSession } from "@/lib/permissions";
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
  onVoteRemoved: (pollId: string) => void;
  onDeleted: (pollId: string) => void;
  onViewTeams: () => void;
}

export function PollCard({
  poll,
  votes,
  currentUser,
  onVoteSaved,
  onVoteRemoved,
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

  const handleRemoveVote = async () => {
    setPending(true);
    setError("");
    const result = await removeVoteAction({ pollId: poll.id });
    setPending(false);
    if (result.success) {
      setSelectedPosition("");
      onVoteRemoved(poll.id);
    } else {
      setError(result.error.message);
    }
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
    <Card className="group relative overflow-hidden border-slate-200 transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate text-base">{poll.title}</CardTitle>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
              <span>{formatDateOnly(poll.futsal_date)}</span>
              {poll.start_time && (
                <span className="text-slate-400">
                  {poll.start_time.slice(0, 5)}
                </span>
              )}
              {poll.venue && (
                <span className="truncate text-slate-400">{poll.venue}</span>
              )}
            </div>
          </div>
          <Badge
            variant={isExpired ? "destructive" : "default"}
            className={
              isExpired
                ? ""
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }
          >
            {isExpired ? "Closed" : "Open"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {poll.description && (
          <p className="line-clamp-2 text-sm text-slate-600">
            {poll.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm text-slate-600">
            <Users className="size-4 text-slate-400" />
            <span className="font-medium">{votes.length}</span> votes
          </span>
          {currentVote && (
            <Badge
              variant="secondary"
              className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700"
            >
              <CheckCircle className="size-3" />
              Voted
            </Badge>
          )}
        </div>

        {!isExpired && poll.status === "scheduled" && (
          <div className="space-y-3 rounded-lg bg-slate-50 p-3">
            <Select
              value={selectedPosition}
              onValueChange={(value) =>
                isPlayerPosition(value) && setSelectedPosition(value)
              }
            >
              <SelectTrigger
                aria-label="Preferred position"
                className="bg-white"
              >
                <SelectValue placeholder="Choose your position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="goalkeeper">🧤 Goalkeeper</SelectItem>
                <SelectItem value="defender">🛡️ Defender</SelectItem>
                <SelectItem value="midfielder">⚙️ Midfielder</SelectItem>
                <SelectItem value="forward">⚡ Forward</SelectItem>
                <SelectItem value="flexible">🔄 Flexible</SelectItem>
              </SelectContent>
            </Select>
            <Button
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={handleVote}
              disabled={!selectedPosition || pending}
            >
              {pending
                ? "Saving..."
                : currentVote
                  ? "Update vote"
                  : "Submit vote"}
            </Button>
            {currentVote && (
              <Button
                variant="ghost"
                className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleRemoveVote}
                disabled={pending}
              >
                <XCircle className="size-3.5" />
                Remove vote
              </Button>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <Dialog open={votersOpen} onOpenChange={setVotersOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 text-xs">
                <List className="size-3.5" />
                Voters
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Voters — {poll.title}</DialogTitle>
                <DialogDescription>
                  {votes.length} player{votes.length !== 1 ? "s" : ""} voted
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-80 space-y-1 overflow-y-auto">
                {votes.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No votes yet.
                  </p>
                ) : (
                  votes.map((vote) => (
                    <div
                      key={vote.id}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-slate-50"
                    >
                      <Avatar className="size-8">
                        <AvatarImage
                          src={vote.user_avatar ?? undefined}
                          alt=""
                        />
                        <AvatarFallback className="bg-slate-200 text-xs">
                          {vote.user_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex-1 text-sm font-medium text-slate-700">
                        {vote.user_name}
                      </span>
                      <Badge variant="outline" className="text-xs capitalize">
                        {vote.position}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={onViewTeams}
          >
            View teams
          </Button>
        </div>

        {canDeleteSession(currentUser.role) && (
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="size-3.5" />
                Delete poll
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete &quot;{poll.title}&quot;?</DialogTitle>
                <DialogDescription>
                  {formatDateOnly(poll.futsal_date)} · {participantCount}{" "}
                  participants · {votes.length} votes
                </DialogDescription>
              </DialogHeader>
              <p className="text-sm text-red-600">
                This action cannot be undone from the app.
              </p>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={pending}
                >
                  {pending ? "Deleting..." : "Delete"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
