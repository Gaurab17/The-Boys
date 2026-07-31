"use client";

import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createPollAction } from "@/features/polls/actions/poll.actions";
import { getDateInTimeZone } from "@/lib/dates/poll-dates";
import { publicEnv } from "@/lib/env/public";
import type { Poll } from "@/types/database";

interface CreatePollFormProps {
  onPollCreated: (poll: Poll) => void;
}

export function CreatePollForm({ onPollCreated }: CreatePollFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [futsalDate, setFutsalDate] = useState(() =>
    getDateInTimeZone(new Date(), publicEnv.NEXT_PUBLIC_APP_TIME_ZONE),
  );
  const [startTime, setStartTime] = useState("");
  const [venue, setVenue] = useState("");
  const [expiresInHours, setExpiresInHours] = useState("24");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    const result = await createPollAction({
      title,
      description,
      futsalDate,
      startTime,
      venue,
      expiresInHours,
    });
    setPending(false);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    onPollCreated(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="poll-title">Title</Label>
        <Input
          id="poll-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="futsal-date">Futsal date</Label>
          <Input
            id="futsal-date"
            type="date"
            value={futsalDate}
            onChange={(event) => setFutsalDate(event.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="start-time">Start time</Label>
          <Input
            id="start-time"
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="venue">Venue</Label>
        <Input
          id="venue"
          value={venue}
          onChange={(event) => setVenue(event.target.value)}
          maxLength={120}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Details</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expires">Voting window (hours)</Label>
        <Input
          id="expires"
          type="number"
          min="1"
          max="168"
          value={expiresInHours}
          onChange={(event) => setExpiresInHours(event.target.value)}
          required
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
      >
        {pending ? "Creating..." : "Create poll"}
      </Button>
    </form>
  );
}
