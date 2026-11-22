import assert from "node:assert/strict";
import { test } from "node:test";
import { profileEntityToRow, profileEntityField } from "../src/profile-fields.ts";

test("profile forms persist database year columns and restore edit values", () => {
  const row = profileEntityToRow({ company: "Example", startYear: 2020, endYear: null, description: "Work" });
  assert.deepEqual(row, { company: "Example", start_year: 2020, end_year: null, description: "Work" });
  assert.equal(profileEntityField(row, "startYear"), 2020);
  assert.equal(profileEntityField(row, "endYear"), null);
  assert.equal(profileEntityField(row, "company"), "Example");
});
