/** Bound list ranges like the deletion queues; reject fractional/non-finite pages. */
export function parsePage(value: string | number | undefined): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= 10_000 ? page : 1;
}
