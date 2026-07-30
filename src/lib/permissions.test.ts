import { describe, expect, it } from "vitest";

import {
  canCreateSession,
  canDeleteSession,
  canManageTeams,
} from "./permissions";

describe("permissions", () => {
  it("allows all users to create sessions", () => {
    expect(canCreateSession("ADMIN")).toBe(true);
    expect(canCreateSession("USER")).toBe(true);
  });

  it("restricts delete and team management to admins", () => {
    expect(canDeleteSession("ADMIN")).toBe(true);
    expect(canManageTeams("ADMIN")).toBe(true);
    expect(canDeleteSession("USER")).toBe(false);
    expect(canManageTeams("USER")).toBe(false);
  });
});
