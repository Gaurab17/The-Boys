import "server-only";

type LogContext = Record<string, boolean | number | string | null | undefined>;

function errorSummary(error: unknown): string {
  if (error == null) return String(error);
  if (error instanceof Error) {
    const extra = error as unknown as Record<string, unknown>;
    const code = typeof extra.code === "string" ? ` (${extra.code})` : "";
    const details =
      extra.details != null ? ` — details: ${errorSummary(extra.details)}` : "";
    return `[${error.name}] ${error.message}${code}${details}`;
  }
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

export const logger = {
  error(message: string, error: unknown, context: LogContext = {}) {
    console.error(`${message}: ${errorSummary(error)}`, context);
  },
  info(message: string, context: LogContext = {}) {
    console.info(message, context);
  },
};
