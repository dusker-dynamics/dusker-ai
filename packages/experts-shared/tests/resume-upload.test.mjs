import assert from "node:assert/strict";
import { test } from "node:test";
import { resumeUploadError } from "../src/constants.ts";

test("resume metadata accepts exactly 4 MiB, rejects larger, empty and non-PDF files", () => {
  const pdf = { type: "application/pdf", size: 4 * 1024 * 1024 };
  assert.equal(resumeUploadError(pdf), null);
  assert.match(resumeUploadError({ ...pdf, size: pdf.size + 1 }), /4 MiB/);
  assert.match(resumeUploadError({ ...pdf, size: 0 }), /non-empty/);
  assert.match(resumeUploadError({ ...pdf, size: NaN }), /non-empty/);
  assert.match(resumeUploadError({ ...pdf, type: "image/png" }), /Only PDF/);
});
