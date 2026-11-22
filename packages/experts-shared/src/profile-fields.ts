/** Explicit boundary between form field names and persisted profile columns. */
const columns: Record<string, string> = { startYear: "start_year", endYear: "end_year" };

export function profileEntityToRow(values: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [columns[key] ?? key, value]));
}

export function profileEntityField(row: Record<string, unknown>, field: string) {
  return row[columns[field] ?? field];
}
