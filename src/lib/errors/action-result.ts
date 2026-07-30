import type { AppErrorCode } from "@/lib/errors/app-error";

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error: {
        code: AppErrorCode;
        message: string;
        fieldErrors?: Record<string, string[]>;
      };
    };
