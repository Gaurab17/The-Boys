"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRightLeft, Shirt, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  GeneratedTeam,
  TeamParticipant,
} from "@/features/team-generation/services/generate-teams";
import type { UserProfile } from "@/types/database";

interface TeamManagerProps {
  teams: GeneratedTeam[];
  onTeamsUpdate: (teams: GeneratedTeam[]) => void;
  currentUser: UserProfile | null;
  loading?: boolean;
}

const POSITION_STYLES: Record<string, string> = {
  goalkeeper: "bg-amber-50 text-amber-700 border-amber-200",
  defender: "bg-sky-50 text-sky-700 border-sky-200",
  midfielder: "bg-emerald-50 text-emerald-700 border-emerald-200",
  forward: "bg-rose-50 text-rose-700 border-rose-200",
  flexible: "bg-slate-100 text-slate-600 border-slate-200",
};

const TEAM_ACCENTS = [
  { chip: "bg-emerald-600", ring: "ring-emerald-100", tint: "bg-emerald-50" },
  { chip: "bg-sky-600", ring: "ring-sky-100", tint: "bg-sky-50" },
  { chip: "bg-violet-600", ring: "ring-violet-100", tint: "bg-violet-50" },
  { chip: "bg-orange-600", ring: "ring-orange-100", tint: "bg-orange-50" },
  { chip: "bg-rose-600", ring: "ring-rose-100", tint: "bg-rose-50" },
  { chip: "bg-cyan-600", ring: "ring-cyan-100", tint: "bg-cyan-50" },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function accentFor(index: number) {
  return TEAM_ACCENTS[index % TEAM_ACCENTS.length] ?? TEAM_ACCENTS[0]!;
}

export function TeamManager({
  teams,
  onTeamsUpdate,
  currentUser,
  loading = false,
}: TeamManagerProps) {
  const isAdmin = currentUser?.role === "ADMIN";
  const [draggedPlayer, setDraggedPlayer] = useState<{
    player: TeamParticipant;
    sourceTeamId: string;
  } | null>(null);
  const [swapMode, setSwapMode] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState<
    { player: TeamParticipant; teamId: string }[]
  >([]);

  const handleDragStart = (player: TeamParticipant, teamId: string) => {
    if (!isAdmin) return;
    setDraggedPlayer({ player, sourceTeamId: teamId });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetTeamId: string) => {
    if (!draggedPlayer || !isAdmin) return;
    const { player, sourceTeamId } = draggedPlayer;
    if (sourceTeamId === targetTeamId) {
      setDraggedPlayer(null);
      return;
    }

    const updatedTeams = teams.map((team) => {
      if (team.id === sourceTeamId) {
        return {
          ...team,
          players: team.players.filter((p) => p.id !== player.id),
        };
      }
      if (team.id === targetTeamId) {
        return { ...team, players: [...team.players, player] };
      }
      return team;
    });

    onTeamsUpdate(updatedTeams);
    setDraggedPlayer(null);
  };

  const handleSwapPlayers = () => {
    const player1 = selectedPlayers[0];
    const player2 = selectedPlayers[1];
    if (!player1 || !player2 || !isAdmin) return;

    const updatedTeams = teams.map((team) => {
      if (team.id === player1.teamId) {
        return {
          ...team,
          players: team.players.map((p) =>
            p.id === player1.player.id ? player2.player : p,
          ),
        };
      }
      if (team.id === player2.teamId) {
        return {
          ...team,
          players: team.players.map((p) =>
            p.id === player2.player.id ? player1.player : p,
          ),
        };
      }
      return team;
    });

    onTeamsUpdate(updatedTeams);
    setSelectedPlayers([]);
    setSwapMode(false);
  };

  const handlePlayerSelect = (player: TeamParticipant, teamId: string) => {
    if (!swapMode || !isAdmin) return;
    const isSelected = selectedPlayers.some((p) => p.player.id === player.id);
    if (isSelected) {
      setSelectedPlayers(
        selectedPlayers.filter((p) => p.player.id !== player.id),
      );
    } else if (selectedPlayers.length < 2) {
      setSelectedPlayers([...selectedPlayers, { player, teamId }]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-600">
            <Users className="size-4.5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Teams</h2>
        </div>
        {isAdmin && teams.length > 0 && (
          <Button
            onClick={() => {
              setSwapMode(!swapMode);
              setSelectedPlayers([]);
            }}
            variant={swapMode ? "default" : "outline"}
            size="sm"
            className={
              swapMode
                ? "bg-violet-600 text-white hover:bg-violet-700"
                : "border-violet-200 text-violet-700 hover:bg-violet-50"
            }
          >
            <ArrowRightLeft className="size-3.5" />
            {swapMode ? "Cancel swap" : "Swap players"}
          </Button>
        )}
      </div>

      {swapMode && (
        <div className="flex flex-col gap-2 rounded-xl border border-violet-200 bg-violet-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-violet-800">
            {selectedPlayers.length === 0 &&
              "Select two players from any teams to swap them."}
            {selectedPlayers.length === 1 &&
              `Selected ${selectedPlayers[0]?.player.name} — pick one more player.`}
            {selectedPlayers.length === 2 &&
              `Swap ${selectedPlayers[0]?.player.name} ↔ ${selectedPlayers[1]?.player.name}?`}
          </p>
          {selectedPlayers.length === 2 && (
            <Button
              onClick={handleSwapPlayers}
              size="sm"
              className="bg-violet-600 text-white hover:bg-violet-700"
            >
              Confirm swap
            </Button>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center py-16">
          <div className="size-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-500">
            Generating teams...
          </p>
        </div>
      ) : teams.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-16">
            <div className="flex size-14 items-center justify-center rounded-full bg-slate-100">
              <Users className="size-7 text-slate-400" />
            </div>
            <p className="mt-4 font-semibold text-slate-900">No teams yet</p>
            <p className="mt-1 max-w-sm text-center text-sm text-slate-500">
              Teams appear automatically once enough players have voted.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team, index) => {
            const accent = accentFor(index);
            return (
              <Card key={team.id} className="border-slate-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2.5 text-base">
                      <div
                        className={`flex size-8 items-center justify-center rounded-lg ${accent.chip}`}
                      >
                        <Shirt className="size-4 text-white" />
                      </div>
                      {team.name}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="text-xs font-medium text-slate-500"
                    >
                      {team.players.length} players
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div
                    className="min-h-[180px] space-y-2 rounded-lg border border-dashed border-slate-200 p-2"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(team.id)}
                  >
                    {team.players.map((player) => {
                      const isSelected = selectedPlayers.some(
                        (p) => p.player.id === player.id,
                      );
                      return (
                        <div
                          key={player.id}
                          draggable={!swapMode && isAdmin}
                          onClick={() => handlePlayerSelect(player, team.id)}
                          onDragStart={() => handleDragStart(player, team.id)}
                          className={`flex items-center gap-3 rounded-lg border p-2.5 transition-colors ${accent.tint} ${
                            isSelected
                              ? "border-violet-400 ring-2 ring-violet-200"
                              : "border-transparent"
                          } ${
                            swapMode
                              ? "cursor-pointer"
                              : isAdmin
                                ? "cursor-move"
                                : "cursor-default"
                          }`}
                        >
                          <div
                            className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white ring-2 ${accent.ring} ${accent.chip}`}
                          >
                            {player.avatar_url ? (
                              <Image
                                src={player.avatar_url}
                                alt={player.name}
                                width={36}
                                height={36}
                                className="size-full rounded-full object-cover"
                              />
                            ) : (
                              initials(player.name)
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-900">
                              {player.name}
                            </p>
                            <Badge
                              variant="outline"
                              className={`mt-0.5 text-[10px] capitalize ${
                                POSITION_STYLES[player.position] ??
                                POSITION_STYLES.flexible
                              }`}
                            >
                              {player.position}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                    {team.players.length === 0 && (
                      <div className="flex h-32 items-center justify-center text-sm text-slate-400">
                        Drop players here
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
