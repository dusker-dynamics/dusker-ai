import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Replace only server infrastructure; exercise the real service functions
// with an in-memory, thenable PostgREST client. No network or database writes.
const mocks = {
  "server-only": "",
  "@/lib/supabase/server": "export const createClient = async () => globalThis.__expertsServiceClient;",
  "@/lib/supabase/admin": "export const createAdminClient = () => null;",
  "@/lib/logger": "export const createLogger = () => ({ warn() {}, error() {}, info() {} });",
};
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(mocks, specifier)) {
      return { url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`, shortCircuit: true };
    }
    if (specifier === "@/lib/supabase/embed") {
      return { url: new URL("../lib/supabase/embed.ts", import.meta.url).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
const { completeStep, submitApplication } = await import("../services/applications.service.ts");
const { getProfileBundle, getOnboardingStartData } = await import("../services/profile.service.ts");
hooks.deregister();

function client(results) {
  const writes = [];
  globalThis.__expertsServiceClient = {
    auth: { async getUser() { return { data: { user: { id: "user", email: "user@example.com" } } }; } },
    from(table) {
      const filters = {};
      let update, selected;
      const query = {
        select(columns) { selected = columns; return query; },
        eq(column, value) { filters[column] = value; return query; },
        update(fields) { update = fields; return query; },
        order() { return query; },
        single() { return query; },
        maybeSingle() { return query; },
        upsert(payload) { writes.push({ table, payload }); return query; },
        then(resolve, reject) {
          const result = results[table];
          return Promise.resolve(typeof result === "function" ? result({ filters, update, selected }) : result ?? { data: [], error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
  return writes;
}

for (const outcome of ["success", "stale", "database failure"]) {
  test(`conditional submission: ${outcome}`, async () => {
    const row = { id: "app", user_id: "user", opportunity_id: "listing", status: "in_progress" };
    client({ applications({ filters, update, selected }) {
      if (!update) {
        const draft = { ...row };
        if (outcome === "stale") row.status = "withdrawn";
        return { data: draft, error: null };
      }
      assert.equal(selected, "id");
      assert.deepEqual(filters, { id: row.id, user_id: row.user_id, status: "in_progress" });
      if (outcome === "database failure") return { data: null, error: { message: "Write failed" } };
      if (!Object.entries(filters).every(([k,v]) => row[k] === v)) return { data: null, error: null };
      Object.assign(row, update);
      return { data: { id: row.id }, error: null };
    } });
    const result = await submitApplication("listing");
    assert.equal(result.ok, outcome === "success");
    assert.equal(row.status, outcome === "success" ? "submitted" : outcome === "stale" ? "withdrawn" : "in_progress");
    if (!result.ok) assert.match(result.error, outcome === "stale" ? /Home/ : /try again/);
  });
}

test("a zero-question screener can be completed with an empty answers map", async () => {
  const writes = client({
    opportunity_steps: { data: { id: "row", step: { id: "quiz", kind: "screener_quiz" } }, error: null },
    quiz_questions: { data: [], error: null },
  });
  assert.deepEqual(await completeStep("opportunity", "quiz", { answers: {} }), { ok: true });
  assert.equal(writes.length, 1);
  assert.deepEqual(writes[0].payload.payload, { answers: {} });
});

test("a failed screening question read cannot save a completion", async () => {
  const writes = client({
    opportunity_steps: { data: { id: "row", step: { id: "quiz", kind: "screener_quiz" } }, error: null },
    quiz_questions: { data: null, error: { message: "Network unavailable" } },
  });
  const result = await completeStep("opportunity", "quiz", { answers: {} });
  assert.equal(result.ok, false);
  assert.match(result.error, /Could not load screening questions/);
  assert.equal(writes.length, 0);
});

test("profile bundle fails rather than rendering a failed table read as empty", async () => {
  client({
    profiles: { data: { id: "user" }, error: null },
    availability: { data: null, error: { message: "Network unavailable" } },
  });
  await assert.rejects(getProfileBundle(), /Could not load your profile details/);
});

test("onboarding fails rather than treating a failed resume read as no resume", async () => {
  client({
    profiles: { data: { id: "user" }, error: null },
    resumes: { data: null, error: { message: "Network unavailable" } },
  });
  await assert.rejects(getOnboardingStartData(), /Could not load your profile details/);
});
