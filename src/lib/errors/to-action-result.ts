import { AppError } from "@/lib/errors/app-error";
import type { ActionResult } from "@/lib/errors/action-result";
import { ZodError } from "zod";

export function toActionError(error: unknown): ActionResult<never> {
  if (error instanceof ZodError) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Check the highlighted fields and try again.",
        fieldErrors: error.flatten().fieldErrors,
      },
    };
  }

  if (error instanceof AppError) {
    return {
      success: false,
      error: { code: error.code, message: error.message },
    };
  }

  return {
    success: false,
    error: {
      code: "UNKNOWN_ERROR",
      message: "Something went wrong. Please try again.",
    },
  };
}
