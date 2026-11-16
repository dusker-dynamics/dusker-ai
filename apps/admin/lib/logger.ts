import "server-only";

/**
 * Structured server-side logger — the single way services, server actions,
 * and route handlers emit diagnostics.
 *
 * - dev: human-readable lines (`HH:MM:SS.mmm WARN  [scope] message`) plus the
 *   serialized error/stack — readable in a terminal pane.
 * - production: one JSON object per line (ship it to any log drain).
 * - level filter via LOG_LEVEL (debug|info|warn|error), defaulting to
 *   debug in dev and info in production.
 *
 * Never log secrets: pass only identifiers and validated fields.
 */

type Level = "debug" | "info" | "warn" | "error";

const LEVEL_WEIGHT: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function minLevel(): Level {
  const raw = process.env.LOG_LEVEL?.toLowerCase();
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
    return raw;
  }
  return process.env.NODE_ENV === "production" ? "info" : "debug";
}

/** Flattens an Error (+ its cause chain) into loggable fields. */
function serializeError(error: unknown): Record<string, unknown> | undefined {
  if (error === undefined || error === null) return undefined;

  const causes: string[] = [];
  let cursor: unknown = error;
  let depth = 0;
  let stack: string | undefined;

  while (cursor instanceof Error && depth < 5) {
    if (depth === 0) {
      stack = cursor.stack;
    } else {
      causes.push(`${cursor.name}: ${cursor.message}`);
    }
    cursor = (cursor as { cause?: unknown }).cause;
    depth += 1;
  }

  if (cursor instanceof Error) causes.push("…");
  else if (cursor !== undefined && cursor !== null) {
    causes.push(String(cursor));
  }

  const first = error as { name?: string; message?: string };
  return {
    name: first.name ?? "UnknownError",
    message: first.message ?? String(error),
    stack,
    ...(causes.length > 0 ? { causes } : {}),
  };
}

function safeJson(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return JSON.stringify({ meta: "unserializable" });
  }
}

function write(
  level: Level,
  scope: string,
  message: string,
  meta?: Record<string, unknown>,
): void {
  if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[minLevel()]) return;

  const err = meta?.error ? serializeError(meta.error) : undefined;
  const rest = meta ? { ...meta } : undefined;
  if (rest && "error" in rest) delete rest.error;

  const sink =
    level === "error"
      ? console.error
      : level === "warn"
        ? console.warn
        : console.log;

  if (process.env.NODE_ENV === "production") {
    sink(
      safeJson({
        ts: new Date().toISOString(),
        level: level.toUpperCase(),
        scope,
        msg: message,
        ...(rest && Object.keys(rest).length > 0 ? { ...rest } : {}),
        ...(err ? { err } : {}),
      }),
    );
    return;
  }

  const time = new Date().toISOString().slice(11, 23);
  const line = `${time} ${level.toUpperCase().padEnd(5)} [${scope}] ${message}${
    rest && Object.keys(rest).length > 0 ? ` ${safeJson(rest)}` : ""
  }`;
  sink(err ? `${line}\n  ${String(err.stack ?? err.message)}` : line);
}

export type Logger = {
  debug: (message: string, meta?: Record<string, unknown>) => void;
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
};

/** Creates a logger bound to a scope (service, route, or action group). */
export function createLogger(scope: string): Logger {
  return {
    debug: (message, meta) => write("debug", scope, message, meta),
    info: (message, meta) => write("info", scope, message, meta),
    warn: (message, meta) => write("warn", scope, message, meta),
    error: (message, meta) => write("error", scope, message, meta),
  };
}
