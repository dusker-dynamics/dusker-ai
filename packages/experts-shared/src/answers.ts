/** Multi-choice answers are JSON text arrays, safe in PostgreSQL text/JSONB. */
export function decodeChoices(value: string): string[] {
  if (!value) return [];
  try {
    const choices: unknown = JSON.parse(value);
    return Array.isArray(choices) && choices.every((item) => typeof item === "string") ? choices : [];
  } catch {
    return [];
  }
}

export function encodeChoices(choices: string[]): string {
  return choices.length ? JSON.stringify([...new Set(choices)]) : "";
}
