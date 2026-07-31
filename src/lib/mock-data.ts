export type Position =
  "goalkeeper" | "defender" | "midfielder" | "forward" | "flexible";
export type AttendanceStatus = "in" | "maybe" | "out" | null;
export type SessionStatus =
  "voting_open" | "upcoming" | "teams_set" | "completed";

export interface MockPlayer {
  id: string;
  name: string;
  initials: string;
  position: Position;
  avatar_url: string | null;
  confirmed: boolean;
}

export const mockPlayers: MockPlayer[] = [
  {
    id: "p1",
    name: "Gaurab",
    initials: "GS",
    position: "midfielder",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p2",
    name: "Saurav",
    initials: "SB",
    position: "forward",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p3",
    name: "Anish",
    initials: "AK",
    position: "defender",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p4",
    name: "Dipesh",
    initials: "DP",
    position: "goalkeeper",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p5",
    name: "Rohan",
    initials: "RK",
    position: "midfielder",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p6",
    name: "Bikram",
    initials: "BT",
    position: "forward",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p7",
    name: "Pratik",
    initials: "PM",
    position: "defender",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p8",
    name: "Hari",
    initials: "HB",
    position: "flexible",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p9",
    name: "Suraj",
    initials: "SC",
    position: "midfielder",
    avatar_url: null,
    confirmed: false,
  },
  {
    id: "p10",
    name: "Niraj",
    initials: "NR",
    position: "defender",
    avatar_url: null,
    confirmed: false,
  },
  {
    id: "p11",
    name: "Anil",
    initials: "AS",
    position: "forward",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p12",
    name: "Rajan",
    initials: "RP",
    position: "goalkeeper",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p13",
    name: "Kiran",
    initials: "KL",
    position: "midfielder",
    avatar_url: null,
    confirmed: true,
  },
  {
    id: "p14",
    name: "Prashant",
    initials: "PG",
    position: "defender",
    avatar_url: null,
    confirmed: true,
  },
];

export const mockNextSession = {
  id: "session-1",
  title: "Friday Futsal",
  dayLabel: "FRIDAY NIGHT FOOTBALL",
  date: "August 7, 2026",
  dayOfWeek: "Friday",
  shortDate: "AUG 07",
  time: "7:00 PM",
  venue: "Velocity Futsal Arena",
  status: "voting_open" as SessionStatus,
  confirmedCount: 14,
  totalSlots: 16,
  votingClosesIn: "5 hours",
  voteCount: 12,
};

export const mockTeamMamba = {
  id: "team-mamba",
  name: "Team Mamba",
  theme: "mamba" as const,
  players: [
    {
      id: "p4",
      name: "Dipesh",
      initials: "DP",
      position: "goalkeeper" as Position,
    },
    {
      id: "p3",
      name: "Anish",
      initials: "AK",
      position: "defender" as Position,
    },
    {
      id: "p7",
      name: "Pratik",
      initials: "PM",
      position: "defender" as Position,
    },
    {
      id: "p1",
      name: "Gaurab",
      initials: "GS",
      position: "midfielder" as Position,
    },
    {
      id: "p5",
      name: "Rohan",
      initials: "RK",
      position: "midfielder" as Position,
    },
    {
      id: "p2",
      name: "Saurav",
      initials: "SB",
      position: "forward" as Position,
    },
    {
      id: "p6",
      name: "Bikram",
      initials: "BT",
      position: "forward" as Position,
    },
  ],
};

export const mockTeamBlaugrana = {
  id: "team-blaugrana",
  name: "Team Blaugrana",
  theme: "blaugrana" as const,
  players: [
    {
      id: "p12",
      name: "Rajan",
      initials: "RP",
      position: "goalkeeper" as Position,
    },
    {
      id: "p10",
      name: "Niraj",
      initials: "NR",
      position: "defender" as Position,
    },
    {
      id: "p14",
      name: "Prashant",
      initials: "PG",
      position: "defender" as Position,
    },
    {
      id: "p13",
      name: "Kiran",
      initials: "KL",
      position: "midfielder" as Position,
    },
    {
      id: "p8",
      name: "Hari",
      initials: "HB",
      position: "midfielder" as Position,
    },
    {
      id: "p11",
      name: "Anil",
      initials: "AS",
      position: "forward" as Position,
    },
    {
      id: "p9",
      name: "Suraj",
      initials: "SC",
      position: "forward" as Position,
    },
  ],
};

export const mockUpcomingSessions = [
  {
    id: "s1",
    title: "Friday Futsal",
    dayNumber: "07",
    month: "AUG",
    time: "7:00 PM",
    venue: "Velocity Futsal Arena",
    confirmedCount: 14,
    totalSlots: 16,
    status: "voting_open" as SessionStatus,
    group: "today" as const,
  },
  {
    id: "s2",
    title: "Tuesday Training",
    dayNumber: "11",
    month: "AUG",
    time: "6:30 PM",
    venue: "Sports Zone Indoor",
    confirmedCount: 8,
    totalSlots: 16,
    status: "upcoming" as SessionStatus,
    group: "this_week" as const,
  },
  {
    id: "s3",
    title: "Friday Futsal",
    dayNumber: "14",
    month: "AUG",
    time: "7:00 PM",
    venue: "Velocity Futsal Arena",
    confirmedCount: 3,
    totalSlots: 16,
    status: "upcoming" as SessionStatus,
    group: "later" as const,
  },
  {
    id: "s4",
    title: "Tuesday Training",
    dayNumber: "18",
    month: "AUG",
    time: "6:30 PM",
    venue: "Sports Zone Indoor",
    confirmedCount: 0,
    totalSlots: 16,
    status: "upcoming" as SessionStatus,
    group: "later" as const,
  },
];

export const mockActivity = [
  {
    id: "a1",
    player: "Saurav",
    initials: "SB",
    action: "confirmed attendance",
    time: "2m ago",
    type: "confirmed" as const,
  },
  {
    id: "a2",
    player: "Gaurab",
    initials: "GS",
    action: "selected Midfielder",
    time: "5m ago",
    type: "position" as const,
  },
  {
    id: "a3",
    player: "Anish",
    initials: "AK",
    action: "changed availability to Maybe",
    time: "12m ago",
    type: "maybe" as const,
  },
  {
    id: "a4",
    player: "Dipesh",
    initials: "DP",
    action: "confirmed attendance",
    time: "28m ago",
    type: "confirmed" as const,
  },
  {
    id: "a5",
    player: "Rohan",
    initials: "RK",
    action: "selected Forward",
    time: "1h ago",
    type: "position" as const,
  },
  {
    id: "a6",
    player: "System",
    initials: "SY",
    action: "teams generated for Friday Futsal",
    time: "2h ago",
    type: "system" as const,
  },
];

export const positionCounts: Record<Position, number> = {
  goalkeeper: 2,
  defender: 4,
  midfielder: 4,
  forward: 3,
  flexible: 1,
};

// Avatar color palette for players (cycled by id index)
export const PLAYER_COLORS = [
  "from-violet-600 to-purple-700",
  "from-blue-600 to-indigo-700",
  "from-emerald-600 to-teal-700",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-sky-500 to-cyan-600",
  "from-fuchsia-500 to-purple-600",
  "from-lime-500 to-green-600",
];

export function playerColor(index: number) {
  return PLAYER_COLORS[index % PLAYER_COLORS.length]!;
}
