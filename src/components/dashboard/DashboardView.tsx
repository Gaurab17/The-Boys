"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { ListChecks, Zap } from "lucide-react";

import { FloatingNavbar } from "./FloatingNavbar";
import { MobileBottomNav } from "./MobileBottomNav";
import { FeaturedMatch } from "./FeaturedMatch";
import { AttendanceSelector } from "./AttendanceSelector";
import { PositionPicker } from "./PositionPicker";
import { MatchReadiness } from "./MatchReadiness";
import { TeamPreview } from "./TeamPreview";
import { UpcomingTimeline } from "./UpcomingTimeline";
import { ActivityFeed } from "./ActivityFeed";
import { PlayerAvatarGroup } from "./PlayerAvatarGroup";
import { CreateSessionDialog } from "./CreateSessionDialog";
import { DeleteSessionDialog } from "./DeleteSessionDialog";

import type { Poll, Vote, UserProfile, Team } from "@/types/database";
import type { Position } from "@/lib/mock-data";
import {
  getFeaturedPoll,
  buildConfirmedPlayers,
  buildPositionCounts,
  buildActivityFeed,
  buildSessionEntries,
  mapTeamPlayers,
  getInitials,
  formatLongDate,
  formatShortDate,
  formatTime,
  getDayOfWeek,
  timeUntil,
} from "@/lib/dashboard-utils";
import {
  submitVoteAction,
  removeVoteAction,
} from "@/features/polls/actions/poll.actions";
import { saveTeamsAction } from "@/features/teams/actions/team.actions";
import { generateTeams } from "@/features/team-generation/services/generate-teams";
import { canDeleteSession } from "@/lib/permissions";

interface DashboardViewProps {
  currentUser: UserProfile;
  polls: Poll[];
  votes: Vote[];
  users: UserProfile[];
  teams: Team[];
}

const EASE = [0.22, 1, 0.36, 1] as const;

const STAGGER: { container: Variants; item: Variants } = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.07 } } },
  item: {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  },
};

export function DashboardView({
  currentUser,
  polls: initialPolls,
  votes: initialVotes,
  users,
  teams: initialTeams,
}: DashboardViewProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // ── Mutable state (local optimistic updates) ───────────────────────────────
  const [polls, setPolls] = useState<Poll[]>(initialPolls);
  const [votes, setVotes] = useState<Vote[]>(initialVotes);
  const [teams, setTeams] = useState<Team[]>(initialTeams);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [createOpen, setCreateOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<Poll | null>(null);
  const [generating, setGenerating] = useState(false);
  const [voteError, setVoteError] = useState("");

  const isAdmin = currentUser.role === "ADMIN";
  const canDelete = canDeleteSession(currentUser.role);
  const userName = currentUser.name;
  const userInitials = getInitials(userName);

  // ── Derived data ───────────────────────────────────────────────────────────
  const featuredPoll = getFeaturedPoll(polls);
  const featuredVotes = featuredPoll
    ? votes.filter((v) => v.poll_id === featuredPoll.id)
    : [];
  const currentVote = featuredPoll
    ? votes.find(
        (v) => v.poll_id === featuredPoll.id && v.user_id === currentUser.id,
      )
    : undefined;
  const confirmedPlayers = featuredPoll
    ? buildConfirmedPlayers(featuredPoll.id, votes)
    : [];
  const positionCounts = featuredPoll
    ? buildPositionCounts(featuredPoll.id, votes)
    : { goalkeeper: 0, defender: 0, midfielder: 0, forward: 0, flexible: 0 };
  const featuredTeams = featuredPoll
    ? teams.filter((t) => t.poll_id === featuredPoll.id)
    : [];
  const activityItems = buildActivityFeed(votes);
  const sessionEntries = buildSessionEntries(polls, votes);

  // Poll hero data
  const heroConfirmedCount = new Set(featuredVotes.map((v) => v.user_id)).size;
  const heroVoteCount = featuredVotes.length;

  // ── Vote interaction state ─────────────────────────────────────────────────
  const [attendance, setAttendance] = useState<"in" | "maybe" | "out" | null>(
    currentVote ? "in" : null,
  );
  const [position, setPosition] = useState<Position | null>(
    (currentVote?.position as Position) ?? null,
  );

  const isVotingOpen =
    featuredPoll?.is_active &&
    featuredPoll.status === "scheduled" &&
    new Date(featuredPoll.expires_at) > new Date();

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handlePositionChange = async (pos: Position) => {
    if (!featuredPoll || !isVotingOpen) return;
    setPosition(pos);
    setAttendance("in");
    setVoteError("");
    const result = await submitVoteAction({
      pollId: featuredPoll.id,
      position: pos,
    });
    if (result.success) {
      setVotes((cur) => [
        ...cur.filter(
          (v) =>
            !(v.poll_id === featuredPoll.id && v.user_id === currentUser.id),
        ),
        result.data,
      ]);
    } else {
      setVoteError(result.error.message);
    }
  };

  const handleAttendanceChange = async (val: "in" | "maybe" | "out") => {
    if (!featuredPoll) return;
    setAttendance(val);
    if (val === "out" && currentVote) {
      setVoteError("");
      const result = await removeVoteAction({ pollId: featuredPoll.id });
      if (result.success) {
        setVotes((cur) =>
          cur.filter(
            (v) =>
              !(v.poll_id === featuredPoll.id && v.user_id === currentUser.id),
          ),
        );
        setPosition(null);
      } else {
        setVoteError(result.error.message);
        setAttendance("in"); // revert
      }
    }
    if (val === "in" && position && !currentVote && isVotingOpen) {
      const result = await submitVoteAction({
        pollId: featuredPoll.id,
        position,
      });
      if (result.success) {
        setVotes((cur) => [
          ...cur.filter(
            (v) =>
              !(v.poll_id === featuredPoll.id && v.user_id === currentUser.id),
          ),
          result.data,
        ]);
      }
    }
  };

  const handleGenerateTeams = async () => {
    if (!featuredPoll || !isAdmin) return;
    setGenerating(true);
    const participants = featuredVotes.map((v) => ({
      id: v.user_id,
      name: v.user_name,
      email:
        users.find((u) => u.id === v.user_id)?.email ?? `${v.user_id}@unknown`,
      position: v.position,
      avatar_url: v.user_avatar,
    }));
    const generated = generateTeams(participants);
    const result = await saveTeamsAction({
      pollId: featuredPoll.id,
      teams: generated.map((t) => ({
        name: t.name,
        playerIds: t.players.map((p) => p.id),
      })),
    });
    setGenerating(false);
    if (result.success) {
      setTeams((cur) => [
        ...cur.filter((t) => t.poll_id !== featuredPoll.id),
        ...result.data,
      ]);
    }
  };

  const handleSessionCreated = (poll: Poll) => {
    setPolls((cur) => [poll, ...cur]);
    startTransition(() => router.refresh());
  };

  const openDeleteSession = (pollId: string) => {
    const poll = polls.find((p) => p.id === pollId);
    if (poll) setSessionToDelete(poll);
  };

  const handleSessionDeleted = (pollId: string) => {
    setPolls((cur) => cur.filter((p) => p.id !== pollId));
    setVotes((cur) => cur.filter((v) => v.poll_id !== pollId));
    setTeams((cur) => cur.filter((t) => t.poll_id !== pollId));
    startTransition(() => router.refresh());
  };

  // ── Tab views ─────────────────────────────────────────────────────────────
  const renderTabContent = () => {
    if (activeTab === "sessions") {
      return (
        <motion.div
          key="sessions"
          variants={STAGGER.container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={STAGGER.item}>
            <div className="mb-3">
              <p
                className="text-[10px] font-bold tracking-[0.16em] uppercase"
                style={{ color: "#d6ad45" }}
              >
                Schedule
              </p>
              <h1
                className="mt-1 text-2xl font-black text-[#f7f5f8]"
                style={{
                  fontFamily: "var(--font-display)",
                  letterSpacing: "-0.02em",
                }}
              >
                All Sessions
              </h1>
            </div>
            <UpcomingTimeline
              sessions={sessionEntries}
              canDelete={canDelete}
              onDeleteSession={openDeleteSession}
            />
          </motion.div>
        </motion.div>
      );
    }

    if (activeTab === "teams") {
      return (
        <motion.div
          key="teams"
          variants={STAGGER.container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={STAGGER.item}>
            <div className="mb-3">
              <p
                className="text-[10px] font-bold tracking-[0.16em] uppercase"
                style={{ color: "#d6ad45" }}
              >
                Squad
              </p>
              <h1
                className="mt-1 text-2xl font-black text-[#f7f5f8]"
                style={{
                  fontFamily: "var(--font-display)",
                  letterSpacing: "-0.02em",
                }}
              >
                Teams
              </h1>
            </div>
            {isAdmin && (
              <Link
                href="/quick-teams"
                className="mb-2 flex items-center justify-between gap-3 rounded-[18px] border px-4 py-3.5 transition-colors hover:bg-white/[0.04]"
                style={{
                  borderColor: "rgba(214,173,69,0.35)",
                  background: "rgba(214,173,69,0.07)",
                }}
              >
                <div>
                  <p className="text-sm font-semibold text-[#f7f5f8]">
                    Quick Teams
                  </p>
                  <p className="text-xs text-[#a8a3ad]">
                    Paste names from the group poll, split into teams, share an
                    image.
                  </p>
                </div>
                <ListChecks className="size-5 shrink-0 text-[#d6ad45]" />
              </Link>
            )}
          </motion.div>

          {featuredPoll ? (
            <>
              <motion.div variants={STAGGER.item}>
                <div className="mb-4 flex items-center justify-between">
                  <p
                    className="text-sm font-semibold"
                    style={{ color: "#f7f5f8" }}
                  >
                    {featuredPoll.title}
                  </p>
                  {isAdmin && (
                    <motion.button
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleGenerateTeams}
                      disabled={generating || heroVoteCount === 0}
                      className="flex items-center gap-2 rounded-[14px] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                      style={{
                        background:
                          "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                        border: "1px solid rgba(139,92,246,0.45)",
                        boxShadow: "0 4px 20px rgba(91,33,182,0.3)",
                      }}
                    >
                      <Zap className="size-3.5" />
                      {generating ? "Generating..." : "Generate Teams"}
                    </motion.button>
                  )}
                </div>
              </motion.div>

              {featuredTeams.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {featuredTeams.map((team, index) => (
                    <motion.div key={team.id} variants={STAGGER.item}>
                      <TeamPreview
                        id={team.id}
                        name={team.team_name}
                        theme={index % 2 === 0 ? "mamba" : "blaugrana"}
                        players={mapTeamPlayers(
                          team.players,
                          users,
                          votes,
                          featuredPoll.id,
                        )}
                        isAdmin={isAdmin}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  variants={STAGGER.item}
                  className="flex flex-col items-center rounded-[20px] py-12 text-center"
                  style={{
                    background: "#111014",
                    border: "1px dashed rgba(255,255,255,0.08)",
                  }}
                >
                  <p className="text-2xl">⚡</p>
                  <p
                    className="mt-3 text-sm font-medium"
                    style={{ color: "#a8a3ad" }}
                  >
                    No teams generated yet
                  </p>
                  <p className="mt-1 text-xs" style={{ color: "#6f6975" }}>
                    {heroVoteCount === 0
                      ? "Waiting for players to vote."
                      : isAdmin
                        ? "Click Generate Teams to create balanced squads."
                        : "Teams will appear once an admin generates them."}
                  </p>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div
              variants={STAGGER.item}
              className="flex flex-col items-center py-24 text-center"
            >
              <p className="text-4xl">⚽</p>
              <p
                className="mt-4 text-lg font-bold"
                style={{ color: "#f7f5f8" }}
              >
                No active session
              </p>
              <p className="mt-1 text-sm" style={{ color: "#6f6975" }}>
                Teams will appear once a session is created.
              </p>
            </motion.div>
          )}
        </motion.div>
      );
    }

    if (activeTab === "players") {
      const allConfirmed = polls.flatMap((p) =>
        buildConfirmedPlayers(p.id, votes),
      );
      const unique = Array.from(
        new Map(allConfirmed.map((pl) => [pl.id, pl])).values(),
      );
      return (
        <motion.div
          key="players"
          variants={STAGGER.container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={STAGGER.item}>
            <div className="mb-4">
              <p
                className="text-[10px] font-bold tracking-[0.16em] uppercase"
                style={{ color: "#d6ad45" }}
              >
                Roster
              </p>
              <h1
                className="mt-1 text-2xl font-black text-[#f7f5f8]"
                style={{
                  fontFamily: "var(--font-display)",
                  letterSpacing: "-0.02em",
                }}
              >
                Players
              </h1>
            </div>

            {unique.length === 0 ? (
              <div
                className="flex flex-col items-center rounded-[20px] py-16 text-center"
                style={{
                  background: "#111014",
                  border: "1px dashed rgba(255,255,255,0.08)",
                }}
              >
                <p className="text-2xl">👥</p>
                <p
                  className="mt-3 text-sm font-medium"
                  style={{ color: "#a8a3ad" }}
                >
                  No players yet
                </p>
                <p className="mt-1 text-xs" style={{ color: "#6f6975" }}>
                  Players will appear here after voting on a session.
                </p>
              </div>
            ) : (
              <div
                className="rounded-[20px] p-5"
                style={{
                  background: "#111014",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div className="space-y-2">
                  {unique.map((pl, i) => (
                    <motion.div
                      key={pl.id}
                      variants={STAGGER.item}
                      className="flex items-center gap-3 rounded-[14px] p-3"
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <PlayerAvatarGroup players={[pl]} size="md" />
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-sm font-semibold"
                          style={{ color: "#f7f5f8" }}
                        >
                          {pl.name}
                        </p>
                        <p
                          className="text-xs capitalize"
                          style={{ color: "#6f6975" }}
                        >
                          {pl.position}
                        </p>
                      </div>
                      <span
                        className="rounded-lg px-2 py-1 text-[10px] font-semibold tracking-wider uppercase"
                        style={{
                          background: "rgba(139,92,246,0.12)",
                          color: "#8b5cf6",
                          border: "1px solid rgba(139,92,246,0.2)",
                        }}
                      >
                        {pl.position}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      );
    }

    // default: "dashboard"
    return (
      <motion.div
        key="dashboard"
        variants={STAGGER.container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {/* ── Welcome header ── */}
        <motion.div
          variants={STAGGER.item}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p
              className="text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ color: "#d6ad45" }}
            >
              {featuredPoll
                ? `${getDayOfWeek(featuredPoll.futsal_date).toUpperCase()} NIGHT FOOTBALL`
                : "FUTSAL MANAGEMENT"}
            </p>
            <h1
              className="mt-1 text-2xl leading-tight font-black text-[#f7f5f8] md:text-3xl"
              style={{
                fontFamily: "var(--font-display)",
                letterSpacing: "-0.02em",
              }}
            >
              Ready for the next match?
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: "#a8a3ad" }}>
              Confirm your attendance and set position preferences below.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <PlayerAvatarGroup players={confirmedPlayers} max={5} size="sm" />
            <span className="text-xs" style={{ color: "#6f6975" }}>
              <span style={{ color: "#78c69b", fontWeight: 600 }}>
                {heroConfirmedCount}
              </span>{" "}
              confirmed
            </span>
          </div>
        </motion.div>

        {polls.length === 0 ? (
          <motion.div
            variants={STAGGER.item}
            className="flex flex-col items-center py-24 text-center"
          >
            <p
              className="text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ⚽
            </p>
            <p className="mt-4 text-lg font-bold" style={{ color: "#f7f5f8" }}>
              No sessions yet
            </p>
            <p className="mt-1 text-sm" style={{ color: "#6f6975" }}>
              {isAdmin
                ? "Create a new session to get started."
                : "Check back soon — an admin will create the next session."}
            </p>
          </motion.div>
        ) : (
          <>
            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Left */}
              <div className="space-y-5 lg:col-span-2">
                {featuredPoll && (
                  <motion.div variants={STAGGER.item}>
                    <FeaturedMatch
                      title={featuredPoll.title}
                      dayLabel={`${getDayOfWeek(featuredPoll.futsal_date).toUpperCase()} NIGHT FOOTBALL`}
                      date={formatLongDate(featuredPoll.futsal_date)}
                      shortDate={formatShortDate(featuredPoll.futsal_date)}
                      time={formatTime(featuredPoll.start_time)}
                      venue={featuredPoll.venue ?? "TBD"}
                      confirmedCount={heroConfirmedCount}
                      totalSlots={16}
                      votingClosesIn={timeUntil(featuredPoll.expires_at)}
                      confirmedPlayers={confirmedPlayers}
                      onConfirm={() => handleAttendanceChange("in")}
                      onChoosePosition={() => {}}
                      onDelete={
                        canDelete
                          ? () => openDeleteSession(featuredPoll.id)
                          : undefined
                      }
                    />
                  </motion.div>
                )}

                {featuredPoll && isVotingOpen && (
                  <motion.div
                    variants={STAGGER.item}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    <AttendanceSelector
                      value={attendance}
                      onChange={handleAttendanceChange}
                    />
                    <PositionPicker
                      value={position}
                      onChange={handlePositionChange}
                      positionCounts={positionCounts}
                      disabled={attendance === "out"}
                    />
                  </motion.div>
                )}

                {voteError && (
                  <p
                    className="rounded-xl px-3 py-2 text-sm"
                    style={{
                      background: "rgba(239,106,118,0.1)",
                      border: "1px solid rgba(239,106,118,0.25)",
                      color: "#ef6a76",
                    }}
                  >
                    {voteError}
                  </p>
                )}
              </div>

              {/* Right */}
              <div className="space-y-5">
                {featuredPoll && (
                  <motion.div variants={STAGGER.item}>
                    <MatchReadiness
                      confirmedCount={heroConfirmedCount}
                      totalSlots={16}
                      voteCount={heroVoteCount}
                      teamsGenerated={featuredTeams.length > 0}
                    />
                  </motion.div>
                )}
                <motion.div variants={STAGGER.item}>
                  <ActivityFeed items={activityItems} />
                </motion.div>
              </div>
            </div>

            {/* ── Teams section ── */}
            {featuredPoll && (
              <motion.div variants={STAGGER.item}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p
                      className="text-[10px] font-bold tracking-[0.14em] uppercase"
                      style={{ color: "#6f6975" }}
                    >
                      Generated Teams
                    </p>
                    <h2
                      className="mt-0.5 text-lg font-bold"
                      style={{
                        fontFamily: "var(--font-display)",
                        color: "#f7f5f8",
                      }}
                    >
                      {featuredPoll.title}
                    </h2>
                  </div>
                  {isAdmin && (
                    <motion.button
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleGenerateTeams}
                      disabled={generating || heroVoteCount === 0}
                      className="flex items-center gap-2 rounded-[14px] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                      style={{
                        background:
                          "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                        border: "1px solid rgba(139,92,246,0.45)",
                        boxShadow: "0 4px 20px rgba(91,33,182,0.3)",
                      }}
                    >
                      <Zap className="size-3.5" />
                      {generating ? "Generating..." : "Generate Teams"}
                    </motion.button>
                  )}
                </div>

                {featuredTeams.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {featuredTeams.map((team, index) => (
                      <TeamPreview
                        key={team.id}
                        id={team.id}
                        name={team.team_name}
                        theme={index % 2 === 0 ? "mamba" : "blaugrana"}
                        players={mapTeamPlayers(
                          team.players,
                          users,
                          votes,
                          featuredPoll.id,
                        )}
                        isAdmin={isAdmin}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className="flex flex-col items-center rounded-[20px] py-12 text-center"
                    style={{
                      background: "#111014",
                      border: "1px dashed rgba(255,255,255,0.08)",
                    }}
                  >
                    <p className="text-2xl">⚡</p>
                    <p
                      className="mt-3 text-sm font-medium"
                      style={{ color: "#a8a3ad" }}
                    >
                      No teams generated yet
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "#6f6975" }}>
                      {heroVoteCount === 0
                        ? "Waiting for players to vote."
                        : isAdmin
                          ? "Click Generate Teams above to create balanced squads."
                          : "Teams will appear once an admin generates them."}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Upcoming timeline ── */}
            <motion.div variants={STAGGER.item}>
              <UpcomingTimeline
                sessions={sessionEntries}
                canDelete={canDelete}
                onDeleteSession={openDeleteSession}
              />
            </motion.div>
          </>
        )}
      </motion.div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <FloatingNavbar
        userName={userName}
        userInitials={userInitials}
        isAdmin={isAdmin}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onCreateSession={() => setCreateOpen(true)}
      />

      <CreateSessionDialog
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleSessionCreated}
      />

      <DeleteSessionDialog
        poll={sessionToDelete}
        isOpen={sessionToDelete !== null}
        onClose={() => setSessionToDelete(null)}
        onDeleted={handleSessionDeleted}
      />

      <main
        className="mx-auto px-4 pb-24 md:pb-12"
        style={{ maxWidth: "1320px", paddingTop: "96px" }}
      >
        {renderTabContent()}
      </main>

      <MobileBottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </>
  );
}
