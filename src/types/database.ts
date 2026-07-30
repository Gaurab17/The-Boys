export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PlayerPosition =
  "goalkeeper" | "defender" | "midfielder" | "forward" | "flexible";

export const PLAYER_POSITIONS = [
  "goalkeeper",
  "defender",
  "midfielder",
  "forward",
  "flexible",
] as const satisfies readonly PlayerPosition[];

export function isPlayerPosition(value: string): value is PlayerPosition {
  return PLAYER_POSITIONS.some((position) => position === value);
}

export type PollStatus = "scheduled" | "cancelled" | "archived";
export type UserRole = "USER" | "ADMIN";

export interface Database {
  public: {
    Tables: {
      polls: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          created_by: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
          expires_at: string;
          futsal_date: string;
          start_time: string | null;
          venue: string | null;
          status: PollStatus;
          deleted_at: string | null;
          deleted_by: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          created_by: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          expires_at: string;
          futsal_date: string;
          start_time?: string | null;
          venue?: string | null;
          status?: PollStatus;
          deleted_at?: string | null;
          deleted_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["polls"]["Insert"]>;
        Relationships: [];
      };
      votes: {
        Row: {
          id: string;
          poll_id: string;
          user_id: string;
          position: PlayerPosition;
          user_name: string;
          user_avatar: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          user_id: string;
          position: PlayerPosition;
          user_name: string;
          user_avatar?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["votes"]["Insert"]>;
        Relationships: [];
      };
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          position: PlayerPosition;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          position?: PlayerPosition;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
        Relationships: [];
      };
      teams: {
        Row: {
          id: string;
          poll_id: string;
          team_name: string;
          players: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          team_name: string;
          players: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["teams"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

export type Poll = Database["public"]["Tables"]["polls"]["Row"];
export type Vote = Database["public"]["Tables"]["votes"]["Row"];
export type UserProfile = Database["public"]["Tables"]["users"]["Row"];
export type Team = Database["public"]["Tables"]["teams"]["Row"];
