import assert from "node:assert/strict";
import { test } from "node:test";
import { isDateOnly, localDateOnly } from "../src/date-only.ts";

test("date-only validation rejects rollover dates and ambiguous input", () => {
  for (const date of ["2000-02-29", "2024-02-29", "2026-11-22", "1990-01-01"]) assert.equal(isDateOnly(date), true, date);
  for (const date of ["1900-02-29", "2025-02-29", "2026-02-31", "2026-04-31", "2026-13-01", "2026-00-00", "2026-1-1", "11/22/2026", "", "2026-11-22T00:00:00Z"]) assert.equal(isDateOnly(date), false, date);
});

test("form defaults use the local calendar day instead of UTC conversion", () => {
  assert.equal(localDateOnly(new Date(2026, 0, 2, 0, 1)), "2026-01-02");
  assert.equal(localDateOnly(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
});
