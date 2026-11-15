/**
 * Supabase embed helper: aliased relation selects can be typed as arrays by
 * supabase-js even when PostgREST returns a single object (many-to-one).
 * This normalizes both shapes.
 */
export function single<T>(value: unknown): T | null {
  if (Array.isArray(value)) {
    return (value[0] as T | undefined) ?? null;
  }
  if (value == null) return null;
  return value as T;
}
