"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {
  GeneratedTeam,
  TeamParticipant,
} from "@/features/team-generation/services/generate-teams";
import type { UserProfile } from "@/types/database";
import { Users, Shirt, ArrowRightLeft } from "lucide-react";

interface TeamManagerProps {
  teams: GeneratedTeam[];
  onTeamsUpdate: (teams: GeneratedTeam[]) => void;
  currentUser: UserProfile | null;
  loading?: boolean;
}

export function TeamManager({
  teams,
  onTeamsUpdate,
  currentUser,
  loading = false,
}: TeamManagerProps) {
  const [draggedPlayer, setDraggedPlayer] = useState<{
    player: TeamParticipant;
    sourceTeamId: string;
  } | null>(null);
  const [swapMode, setSwapMode] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState<
    { player: TeamParticipant; teamId: string }[]
  >([]);

  const handleDragStart = (player: TeamParticipant, teamId: string) => {
    if (currentUser?.role !== "ADMIN") return;
    setDraggedPlayer({ player, sourceTeamId: teamId });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetTeamId: string) => {
    if (!draggedPlayer || currentUser?.role !== "ADMIN") return;

    const { player, sourceTeamId } = draggedPlayer;

    if (sourceTeamId === targetTeamId) {
      setDraggedPlayer(null);
      return;
    }

    // Move player from source team to target team
    const updatedTeams = teams.map((team) => {
      if (team.id === sourceTeamId) {
        return {
          ...team,
          players: team.players.filter((p) => p.id !== player.id),
        };
      }
      if (team.id === targetTeamId) {
        return {
          ...team,
          players: [...team.players, player],
        };
      }
      return team;
    });

    onTeamsUpdate(updatedTeams);
    setDraggedPlayer(null);
  };

  const handleSwapPlayers = () => {
    const player1 = selectedPlayers[0];
    const player2 = selectedPlayers[1];
    if (!player1 || !player2 || currentUser?.role !== "ADMIN") return;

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
    if (!swapMode || currentUser?.role !== "ADMIN") return;

    const isSelected = selectedPlayers.some((p) => p.player.id === player.id);

    if (isSelected) {
      setSelectedPlayers(
        selectedPlayers.filter((p) => p.player.id !== player.id),
      );
    } else if (selectedPlayers.length < 2) {
      setSelectedPlayers([...selectedPlayers, { player, teamId }]);
    }
  };

  const getPositionColor = (position: string) => {
    switch (position) {
      case "goalkeeper":
        return "bg-red-100 text-red-800";
      case "defender":
        return "bg-blue-100 text-blue-800";
      case "midfielder":
        return "bg-green-100 text-green-800";
      case "forward":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTeamNumber = (teamId: string) => {
    return Number.parseInt(teamId.split("-").at(-1) ?? "", 10) || 1;
  };

  const getTeamJerseyAccent = (teamId: string) => {
    const teamNumber = getTeamNumber(teamId);
    const colors = [
      "ring-gray-300 bg-gray-50",
      "ring-gray-400 bg-gray-100",
      "ring-blue-200 bg-blue-50",
      "ring-red-200 bg-red-50",
      "ring-green-200 bg-green-50",
      "ring-yellow-200 bg-yellow-50",
      "ring-purple-200 bg-purple-50",
      "ring-pink-200 bg-pink-50",
      "ring-indigo-200 bg-indigo-50",
      "ring-orange-200 bg-orange-50",
      "ring-teal-200 bg-teal-50",
      "ring-cyan-200 bg-cyan-50",
      "ring-emerald-200 bg-emerald-50",
      "ring-rose-200 bg-rose-50",
      "ring-violet-200 bg-violet-50",
      "ring-amber-200 bg-amber-50",
      "ring-lime-200 bg-lime-50",
      "ring-sky-200 bg-sky-50",
      "ring-fuchsia-200 bg-fuchsia-50",
      "ring-slate-200 bg-slate-50",
    ];
    return (
      colors[(teamNumber - 1) % colors.length] || "ring-gray-200 bg-gray-50"
    );
  };

  const getTeamJerseyColor = (teamId: string) => {
    const teamNumber = getTeamNumber(teamId);
    const colors = [
      "bg-white border-2 border-gray-400",
      "bg-black",
      "bg-blue-600",
      "bg-red-600",
      "bg-green-600",
      "bg-yellow-500",
      "bg-purple-600",
      "bg-pink-600",
      "bg-indigo-600",
      "bg-orange-600",
      "bg-teal-600",
      "bg-cyan-600",
      "bg-emerald-600",
      "bg-rose-600",
      "bg-violet-600",
      "bg-amber-600",
      "bg-lime-600",
      "bg-sky-600",
      "bg-fuchsia-600",
      "bg-slate-600",
    ];
    return colors[(teamNumber - 1) % colors.length] || "bg-gray-600";
  };

  const getTeamJerseyTextColor = (teamId: string) => {
    const teamNumber = getTeamNumber(teamId);
    const textColors = [
      "text-gray-800",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-black",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-white",
      "text-black",
      "text-black",
      "text-white",
      "text-white",
      "text-white",
    ];
    return textColors[(teamNumber - 1) % textColors.length] || "text-white";
  };

  const getPlayerAvatarColor = (teamId: string) => {
    const teamNumber = getTeamNumber(teamId);
    const colors = [
      "bg-white border-2 border-gray-400 text-gray-800 ring-gray-300",
      "bg-black text-white ring-gray-400",
      "bg-blue-600 text-white ring-blue-300",
      "bg-red-600 text-white ring-red-300",
      "bg-green-600 text-white ring-green-300",
      "bg-yellow-500 text-black ring-yellow-300",
      "bg-purple-600 text-white ring-purple-300",
      "bg-pink-600 text-white ring-pink-300",
      "bg-indigo-600 text-white ring-indigo-300",
      "bg-orange-600 text-white ring-orange-300",
      "bg-teal-600 text-white ring-teal-300",
      "bg-cyan-600 text-white ring-cyan-300",
      "bg-emerald-600 text-white ring-emerald-300",
      "bg-rose-600 text-white ring-rose-300",
      "bg-violet-600 text-white ring-violet-300",
      "bg-amber-600 text-black ring-amber-300",
      "bg-lime-600 text-black ring-lime-300",
      "bg-sky-600 text-white ring-sky-300",
      "bg-fuchsia-600 text-white ring-fuchsia-300",
      "bg-slate-600 text-white ring-slate-300",
    ];
    return (
      colors[(teamNumber - 1) % colors.length] ||
      "bg-gray-600 text-white ring-gray-400"
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700">
            <Users className="h-5 w-5 text-white" />
          </div>
          <h2 className="bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-2xl font-bold text-transparent">
            Team Management
          </h2>
        </div>
        {currentUser?.role === "ADMIN" && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={() => setSwapMode(!swapMode)}
              variant={swapMode ? "default" : "outline"}
              size="sm"
              className={`flex h-10 w-full items-center justify-center gap-2 px-4 font-semibold transition-all duration-200 sm:w-auto ${
                swapMode
                  ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg hover:from-purple-700 hover:to-purple-800 hover:shadow-xl"
                  : "border-2 border-purple-200 text-purple-700 hover:border-purple-300 hover:bg-purple-50"
              }`}
            >
              <ArrowRightLeft className="h-4 w-4" />
              {swapMode ? "Cancel Swap" : "Swap Players"}
            </Button>
          </div>
        )}
      </div>

      {swapMode && (
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-purple-100 shadow-lg">
          <CardContent className="pt-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-purple-700">
                <ArrowRightLeft className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-purple-800">
                Swap Mode Active
              </h3>
            </div>
            <p className="mb-3 text-sm text-purple-700">
              {selectedPlayers.length === 0 &&
                "Select two players to swap between teams"}
              {selectedPlayers.length === 1 &&
                `Selected: ${selectedPlayers[0]?.player.name}. Select another player to swap.`}
              {selectedPlayers.length === 2 &&
                `Ready to swap ${selectedPlayers[0]?.player.name} and ${selectedPlayers[1]?.player.name}`}
            </p>
            {selectedPlayers.length === 2 && (
              <Button
                onClick={handleSwapPlayers}
                className="bg-gradient-to-r from-purple-600 to-purple-700 font-semibold text-white shadow-lg transition-all duration-200 hover:from-purple-700 hover:to-purple-800 hover:shadow-xl"
                size="sm"
              >
                Confirm Swap
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="py-12 text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="font-medium text-gray-600">Generating teams...</p>
        </div>
      ) : teams.length === 0 ? (
        <Card className="border border-gray-200 bg-white/95 shadow-xl backdrop-blur-sm">
          <CardContent className="pt-12 pb-12">
            <div className="text-center text-gray-500">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300">
                <Users className="h-8 w-8 text-gray-600" />
              </div>
              <p className="mb-2 text-lg font-medium text-gray-700">
                No teams available
              </p>
              <p className="text-gray-500">
                Teams will be generated when there are enough votes and players.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="w-full border border-gray-200 bg-white/95 shadow-xl backdrop-blur-sm"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg shadow-lg ${getTeamJerseyColor(team.id)}`}
                    >
                      <Shirt
                        className={`h-4 w-4 ${getTeamJerseyTextColor(team.id)}`}
                      />
                    </div>
                    {team.name}
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className={`${getTeamJerseyAccent(team.id)} font-semibold`}
                  >
                    {team.players.length} players
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="min-h-[200px] space-y-3 rounded-lg border-2 border-dashed border-gray-200 p-2"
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
                        draggable={!swapMode && currentUser?.role === "ADMIN"}
                        onClick={() => handlePlayerSelect(player, team.id)}
                        className={`flex items-center justify-between bg-gradient-to-r from-gray-50 p-4 ${getTeamJerseyAccent(team.id).split(" ")[1]} rounded-xl border border-gray-100 transition-all duration-200 hover:shadow-md ${currentUser?.role === "ADMIN" ? "cursor-pointer" : "cursor-default"} ${
                          isSelected
                            ? "bg-purple-100 ring-2 ring-purple-500"
                            : ""
                        } ${swapMode ? "cursor-pointer" : currentUser?.role === "ADMIN" ? "cursor-move" : "cursor-default"}`}
                        onDragStart={() => handleDragStart(player, team.id)}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full text-sm font-bold shadow-lg ring-2 ${getPlayerAvatarColor(team.id)}`}
                          >
                            {player.avatar_url ? (
                              <Image
                                src={player.avatar_url}
                                alt={player.name}
                                width={40}
                                height={40}
                                className="h-full w-full rounded-full object-cover"
                                onError={(e) => {
                                  // Hide the broken image and show initials instead
                                  e.currentTarget.style.display = "none";
                                  const fallback = e.currentTarget
                                    .nextElementSibling as HTMLElement;
                                  if (fallback) {
                                    fallback.style.display = "flex";
                                  }
                                }}
                              />
                            ) : null}
                            <span
                              className="text-xs font-bold"
                              style={{
                                display: player.avatar_url ? "none" : "flex",
                              }}
                            >
                              {player.name
                                .split(" ")
                                .map((name) => name.charAt(0))
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <div className="font-semibold text-gray-900">
                                {player.name}
                              </div>
                              <Badge
                                className={`${getPositionColor(player.position)} px-2 py-0.5 text-xs font-medium`}
                              >
                                {player.position}
                              </Badge>
                            </div>
                            <div className="text-sm text-gray-500">
                              {player.email}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {team.players.length === 0 && (
                    <div className="flex h-32 items-center justify-center text-gray-400">
                      <p>Drop players here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
