import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface User {
  id: string;
  email: string;
  name: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  skill_level: "beginner" | "intermediate" | "advanced";
  avatar_url?: string;
  role: "USER" | "ADMIN";
  created_at: string;
  updated_at: string;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  created_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

export interface Vote {
  id: string;
  poll_id: string;
  user_id: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  user_name: string;
  user_avatar: string;
  created_at: string;
}

export interface Team {
  id: string;
  poll_id: string;
  name: string;
  formation?: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  created_at: string;
}

export interface TeamWithMembers extends Team {
  team_members: (TeamMember & { user: User })[];
}
