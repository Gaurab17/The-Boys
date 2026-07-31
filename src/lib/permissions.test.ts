import { describe, expect, it } from "vitest";

import {
  canCreateSession,
  canDeleteSession,
  canManageTeams,
} from "./permissions";

describe("permissions", () => {
  it("restricts create, delete, and team management to admins", () => {
    expect(canCreateSession("ADMIN")).toBe(true);
    expect(canDeleteSession("ADMIN")).toBe(true);
    expect(canManageTeams("ADMIN")).toBe(true);
    expect(canCreateSession("USER")).toBe(false);
    expect(canDeleteSession("USER")).toBe(false);
    expect(canManageTeams("USER")).toBe(false);
  });
});
