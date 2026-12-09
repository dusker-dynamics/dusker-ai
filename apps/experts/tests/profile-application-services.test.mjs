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
const { completeStep } = await import("../services/applications.service.ts");
const { getProfileBundle, getOnboardingStartData } = await import("../services/profile.service.ts");
hooks.deregister();

function client(results) {
  const writes = [];
  globalThis.__expertsServiceClient = {
    auth: { async getUser() { return { data: { user: { id: "user", email: "user@example.com" } } }; } },
    from(table) {
      const query = {
        select() { return query; },
        eq() { return query; },
        order() { return query; },
        single() { return query; },
        maybeSingle() { return query; },
        upsert(payload) { writes.push({ table, payload }); return query; },
        then(resolve, reject) {
          return Promise.resolve(results[table] ?? { data: [], error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
  return writes;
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
