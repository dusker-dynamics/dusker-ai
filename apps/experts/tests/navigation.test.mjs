import assert from "node:assert/strict";
import { test } from "node:test";
import { safeReturnPath, flowDestination, withReturnPath } from "../lib/navigation.ts";

test("preserves internal destinations, filters, and anchors", () => {
  assert.equal(
    safeReturnPath("/jobs/research?source=saved#requirements"),
    "/jobs/research?source=saved#requirements",
  );
  assert.equal(
    safeReturnPath("/explore?q=research&page=2"),
    "/explore?q=research&page=2",
  );
  assert.equal(safeReturnPath("/profile?tab=account"), "/profile?tab=account");
});

test("application intent survives auth and onboarding without flow loops", () => {
  const destination = "/apply/123?source=browse";
  for (const route of ["/login", "/signup", "/onboarding", "/onboarding/profile", "/onboarding/phone", "/onboarding/work-authorization"]) {
    const href = withReturnPath(route, destination);
    assert.equal(new URL(href, "https://experts.local").searchParams.get("next"), destination);
  }
  for (const value of ["/onboarding?next=/onboarding", "/login", "/signup", "//evil.example", "https://evil.example", ["/home", "/apply/123"]]) {
    assert.equal(flowDestination(value), "/home");
  }
});

test("rejects external, malformed, and disguised redirect destinations", () => {
  for (const value of [
    undefined,
    null,
    "",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/%2fexample.com",
    "/%5cexample.com",
    "/\nexample.com",
    "/%0aexample.com",
    "/%ZZ",
    "/foo/..//example.com",
  ]) {
    assert.equal(safeReturnPath(value), "/home", String(value));
  }
});

test("supports a contextual fallback and normalizes internal paths", () => {
  assert.equal(safeReturnPath("//example.com", "/explore"), "/explore");
  assert.equal(safeReturnPath("/jobs/../explore"), "/explore");
});
