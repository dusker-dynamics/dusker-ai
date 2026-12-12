import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePublicFilters, publicBrowseHref } from "../lib/opportunity-filters.ts";

test("public browse normalizes repeated, invalid, and out-of-range parameters", () => {
  assert.deepEqual(parsePublicFilters({ q: ["one", "two"], page: "Infinity", tab: "admin", currency: "EUR" }), { query: "", page: 1, type: "", currency: "" });
  assert.equal(parsePublicFilters({ page: "2.7" }).page, 2);
  assert.equal(parsePublicFilters({ page: "-5" }).page, 1);
  assert.equal(parsePublicFilters({ page: "9999999" }).page, 10000);
  assert.equal(parsePublicFilters({ q: "AI,(status.eq.draft)%" }).query, "AI status eq draft");
});

test("public browse links preserve validated filters across pages", () => {
  const filters = parsePublicFilters({ q: "AI researcher", tab: "project_based", currency: "INR" });
  assert.equal(publicBrowseHref(filters, 2), "/?q=AI+researcher&tab=project_based&currency=INR&page=2#opportunities");
  assert.equal(publicBrowseHref(filters), "/?q=AI+researcher&tab=project_based&currency=INR#opportunities");
});

test("guest explore pagination and role return URLs stay on /explore", () => {
  const filters = parsePublicFilters({ q: "Machine learning", currency: "USD" });
  assert.equal(publicBrowseHref(filters, 2, "/explore"), "/explore?q=Machine+learning&currency=USD&page=2#opportunities");
  assert.equal(publicBrowseHref(filters, 1, "/explore"), "/explore?q=Machine+learning&currency=USD#opportunities");
  assert.equal(publicBrowseHref(parsePublicFilters({}), 1, "/explore"), "/explore#opportunities");
});
