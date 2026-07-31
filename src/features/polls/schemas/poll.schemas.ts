import { z } from "zod";

import { PLAYER_POSITIONS } from "@/types/database";

const uuidSchema = z.uuid("Invalid identifier");
const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine(
    (value) => !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)),
    "Invalid date",
  );
const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm");

export const createPollSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional().default(""),
  futsalDate: dateOnlySchema,
  startTime: timeSchema.optional().or(z.literal("")),
  venue: z.string().trim().max(120).optional().default(""),
  expiresInHours: z.coerce.number().int().min(1).max(168),
});

export const updatePollSchema = createPollSchema
  .partial()
  .extend({ id: uuidSchema });
export const deletePollSchema = z.object({ pollId: uuidSchema });
export const attendanceSchema = z.object({
  pollId: uuidSchema,
  attending: z.boolean(),
});
export const voteSchema = z.object({
  pollId: uuidSchema,
  position: z.enum(PLAYER_POSITIONS),
});
export const removeVoteSchema = z.object({ pollId: uuidSchema });
export const generateTeamsSchema = z.object({
  pollId: uuidSchema,
  teamCount: z.number().int().positive().max(20).optional(),
});
export const movePlayerSchema = z.object({
  pollId: uuidSchema,
  playerId: uuidSchema,
  sourceTeamId: z.string().min(1),
  targetTeamId: z.string().min(1),
});
export const swapPlayersSchema = z.object({
  pollId: uuidSchema,
  firstPlayerId: uuidSchema,
  secondPlayerId: uuidSchema,
});

export type CreatePollInput = z.infer<typeof createPollSchema>;
