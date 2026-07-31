import type { UserRole } from "@/types/database";

export function canCreateSession(role: UserRole) {
  return role === "ADMIN";
}

export function canEditSession(role: UserRole) {
  return role === "ADMIN";
}

export function canDeleteSession(role: UserRole) {
  return role === "ADMIN";
}

export function canGenerateTeams(role: UserRole) {
  return role === "ADMIN";
}

export function canManageTeams(role: UserRole) {
  return role === "ADMIN";
}
