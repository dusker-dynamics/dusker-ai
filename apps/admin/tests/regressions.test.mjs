import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(new URL("../package.json", import.meta.url));
const { transformSync } = require("next/dist/build/swc");

// Run real service/action code with explicit local doubles. No credentials,
// network requests, Next server, or database are used by these tests.
function load(relativePath, mocks = {}) {
  const cache = new Map();
  function visit(filename) {
    if (cache.has(filename)) return cache.get(filename).exports;
    const loaded = { exports: {} };
    cache.set(filename, loaded);
    const source = transformSync(readFileSync(filename, "utf8"), {
      jsc: { parser: { syntax: "typescript" }, target: "es2022" },
      module: { type: "commonjs" },
      filename,
    }).code;
    const localRequire = (specifier) => {
      if (Object.hasOwn(mocks, specifier)) return mocks[specifier];
      if (specifier === "server-only") return {};
      if (specifier === "zod") return require(specifier);
      if (specifier.startsWith("@repo/experts-shared/")) {
        return visit(require.resolve(specifier));
      }
      if (specifier.startsWith(".")) {
        return visit(resolve(dirname(filename), `${specifier}.ts`));
      }
      throw new Error(`Unmocked import: ${specifier}`);
    };
    vm.runInThisContext(`(function(require, module, exports) {${source}\n})`, { filename })(
      localRequire, loaded, loaded.exports,
    );
    return loaded.exports;
  }
  return visit(resolve(root, relativePath));
}

const auth = { hasActiveAdminSession: async () => true };
const logger = { createLogger: () => ({ warn() {}, error() {} }) };
const audit = { recordAdminAction: async () => {} };

function applicationService(admin) {
  return load("services/applications.service.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => admin },
    "@/lib/supabase/embed": { single: value => value ?? null },
    "./auth.service": auth,
  });
}

test("only an absent detail row resolves to not found", async () => {
  for (const error of [null, { message: "offline" }]) {
    const detail = applicationService({ from() {
      return Object.assign(query({}), { maybeSingle: async () => ({ data: null, error }) });
    } }).getApplicationDetail("application");
    if (error) await assert.rejects(detail, /Could not load application/);
    else assert.equal(await detail, null);
  }
});

test("a snapshot replaces live answers, but an unreadable evidence source blocks review", async () => {
  for (const failing of ["application_answers", "resumes", "application_snapshots", "user_step_completions"]) {
    for (const snapshot of [null, { steps: [] }]) {
      const reads = [];
      const service = applicationService({
        auth: { admin: { getUserById: async () => ({ error: { message: "offline" } }) } },
        from(table) {
          reads.push(table);
          const data = table === "applications" ? { user_id: "user" } : table === "application_snapshots" ? snapshot : null;
          const result = { data, error: table === failing ? { message: "offline" } : null };
          return Object.assign(query(result), { maybeSingle: async () => result });
        },
      });
      const detail = service.getApplicationDetail("application");
      if (snapshot && failing === "application_answers") {
        const value = await detail;
        assert.deepEqual(value.answers, []);
        assert.equal(value.application_count, null);
        assert.equal(value.user.status, "unknown");
        assert.ok(!reads.includes("application_answers"));
      } else await assert.rejects(detail, /Could not load/);
    }
  }
});

test("a competing review (including same-target no-op) never claims to have sent the draft", async () => {
  for (const response of [{ data: "unchanged" }, { error: { message: "Application changed; refresh before reviewing" } }]) {
    let calls = 0;
    const service = applicationService({ rpc(name, input) {
      calls++;
      assert.equal(name, "review_application");
      assert.equal(input.p_expected, "submitted");
      return response;
    } });
    const action = load("app/(admin)/applications/actions.ts", {
      "next/cache": { revalidatePath: assert.fail },
      "@/services/auth.service": { getActiveAdminProfile: async () => ({ role: "admin", id: "admin" }) },
      "@/services/applications.service": service,
    });
    const result = await action.setApplicationStatusAction("application", "accepted", "draft", "submitted");
    assert.equal(result.conflict, true);
    assert.equal(result.ok, false);
    assert.equal(calls, 1);
  }
});

test("recipient lookup guards service-role access and scopes literal name searches", async () => {
  let allowed = false;
  const calls = [];
  const lookup = load("app/(admin)/earnings/recipient-search.ts", {
    "@/services/auth.service": { hasActiveAdminSession: async () => allowed },
    "@/lib/supabase/admin": { createAdminClient() {
      const builder = query({ data: [] });
      for (const name of ["from", "select", "ilike", "limit"]) builder[name] = (...args) => {
        calls.push([name, ...args]); return builder;
      };
      return builder;
    } },
  }).searchRecipients;
  assert.ok((await lookup("name")).error);
  allowed = true;
  for (const term of [null, "a", "**", "a".repeat(81)]) assert.ok((await lookup(term)).error);
  assert.deepEqual(calls, []);
  assert.deepEqual((await lookup("a%_\\" )).items, []);
  assert.deepEqual(calls, [["from", "profiles"], ["select", "id, full_name"], ["ilike", "full_name", "%a\\%\\_\\\\%"], ["limit", 12]]);
});

function query(result) {
  const builder = {};
  for (const method of ["select", "eq", "order", "range", "limit"]) {
    builder[method] = () => builder;
  }
  builder.then = (done, reject) => Promise.resolve(result).then(done, reject);
  return builder;
}

test("pagination rejects invalid database ranges", () => {
  const { parsePage } = load("lib/pagination.ts");
  for (const input of [undefined, "", "Infinity", "NaN", "-2", "1.5", "10001", "1e100"]) {
    assert.equal(parsePage(input), 1, String(input));
  }
  assert.equal(parsePage("3"), 3);
  assert.equal(parsePage(10_000), 10_000);
});

test("question form raw resolver values survive server-side validation", async () => {
  const { quizQuestionSchema } = load("../../packages/experts-shared/src/schemas.ts");
  const { zodResolver } = require("@hookform/resolvers/zod");
  const input = {
    type: "single_choice", prompt: "Choose one option", helperText: "",
    options: ["Yes", "No"], maxLength: "", required: true,
  };
  // Without raw:true, maxLength becomes null and the server rejects the form.
  const transformed = quizQuestionSchema.parse(input);
  assert.equal(quizQuestionSchema.safeParse(transformed).success, false);
  const resolveForm = zodResolver(quizQuestionSchema, undefined, { raw: true });
  const result = await resolveForm(input, {}, { fields: {}, shouldUseNativeValidation: false });
  assert.equal(result.values.maxLength, "");
  assert.equal(quizQuestionSchema.safeParse(result.values).success, true);
  const builder = readFileSync(resolve(root, "components/opportunities/steps-builder.tsx"), "utf8");
  assert.match(builder, /zodResolver\(quizQuestionSchema, undefined, \{ raw: true \}\)/);
});

test("attaching a step appends after the highest sort despite deletion gaps", async () => {
  let inserted;
  let reads = 0;
  const admin = {
    from: () => {
      const builder = query({});
      builder.maybeSingle = async () => ++reads === 1
        ? { data: null, error: null }
        : { data: { sort: 2 }, error: null };
      builder.insert = async (value) => { inserted = value; return { error: null }; };
      return builder;
    },
  };
  const { attachStep } = load("services/opportunities.service.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => admin },
    "@/lib/supabase/embed": {},
    "@/lib/logger": logger,
    "./auth.service": auth,
    "./audit.service": audit,
  });
  assert.equal((await attachStep("admin", "opportunity", "template")).ok, true);
  assert.equal(inserted.sort, 3);
});

for (const [filename, functionName, message] of [
  ["applications", "listApplications", /Could not load applications/],
  ["earnings", "listEarnings", /Could not load earnings records/],
  ["referrals", "listReferrals", /Could not load referrals/],
]) {
  test(`${functionName} does not disguise a database failure as an empty ledger`, async () => {
    const service = load(`services/${filename}.service.ts`, {
      "@/lib/supabase/admin": {
        createAdminClient: () => ({ from: () => query({ data: null, count: null, error: { message: "unavailable" } }) }),
      },
      "@/lib/supabase/embed": {},
      "./auth.service": auth,
      "./audit.service": audit,
    });
    await assert.rejects(service[functionName]({}), message);
  });
}

test("missing earnings profile names stay empty rather than displaying 'null'", async () => {
  const { listEarnings } = load("services/earnings.service.ts", {
    "@/lib/supabase/admin": {
      createAdminClient: () => ({
        from: () => query({ data: [{ id: "record", user: null }], count: 1, error: null }),
      }),
    },
    "./auth.service": auth,
    "./audit.service": audit,
  });
  assert.equal((await listEarnings({})).items[0].user_name, "");
});

test("ban and unban cannot override the selected user through form input", async () => {
  const selected = "11111111-1111-4111-8111-111111111111";
  const other = "22222222-2222-4222-8222-222222222222";
  const targets = [];
  const capture = async (input) => { targets.push(input.userId); return { ok: true }; };
  const actions = load("app/(admin)/users/actions.ts", {
    "next/cache": { revalidatePath() {} },
    "@/services/auth.service": { getActiveAdminProfile: async () => ({ id: "admin", role: "admin" }) },
    "@/services/users.service": { banUser: capture, unbanUser: capture },
  });
  assert.equal((await actions.banUserAction(selected, { userId: other, reason: "Test reason" })).ok, true);
  assert.equal((await actions.unbanUserAction(selected, { userId: other, liftNote: "" })).ok, true);
  assert.deepEqual(targets, [selected, selected]);
});

for (const [data, error] of [
  [{ id: "deletion-job" }, null],
  [null, { message: "database unavailable" }],
]) {
  test(`unban preserves deletion locks when ${data ? "cleanup is pending" : "the lock check fails"}`, async () => {
    let restored = false;
    const admin = {
      from: (table) => {
        assert.equal(table, "account_deletion_jobs");
        const builder = query({});
        builder.neq = () => builder;
        builder.maybeSingle = async () => ({ data, error });
        return builder;
      },
      auth: { admin: { updateUserById: async () => { restored = true; return { error: null }; } } },
    };
    const { unbanUser } = load("services/users.service.ts", {
      "@/lib/supabase/admin": { createAdminClient: () => admin },
      "@/lib/supabase/embed": {},
      "@/lib/logger": logger,
      "./user-deletion.service": {},
      "./auth.service": auth,
      "./audit.service": audit,
    });
    assert.equal((await unbanUser({ adminId: "admin", userId: "user" })).ok, false);
    assert.equal(restored, false);
  });
}

test("unban closes every open ban record after retries", async () => {
  const filters = [];
  let lifted;
  const admin = {
    from: (table) => {
      const builder = query({ error: null });
      builder.neq = () => builder;
      builder.maybeSingle = async () => ({ data: null, error: null });
      builder.update = (value) => { if (table === "bans") lifted = value; return builder; };
      builder.eq = (key, value) => { filters.push([table, key, value]); return builder; };
      builder.is = (key, value) => { filters.push([table, key, value]); return builder; };
      return builder;
    },
    auth: { admin: { updateUserById: async () => ({ error: null }) } },
  };
  const { unbanUser } = load("services/users.service.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => admin },
    "@/lib/supabase/embed": {},
    "@/lib/logger": logger,
    "./user-deletion.service": {},
    "./auth.service": auth,
    "./audit.service": audit,
  });
  assert.equal((await unbanUser({ adminId: "admin", userId: "user", liftNote: "Restored" })).ok, true);
  assert.equal(lifted.lift_note, "Restored");
  assert.ok(filters.some(([table, key, value]) => table === "bans" && key === "user_id" && value === "user"));
  assert.ok(filters.some(([table, key, value]) => table === "bans" && key === "lifted_at" && value === null));
});

function proxyHarness(profile) {
  let signOuts = 0;
  const cookies = () => {
    const values = new Map();
    return {
      getAll: () => [...values.values()],
      set: (cookieOrName, value, options) => {
        const cookie = typeof cookieOrName === "string"
          ? { name: cookieOrName, value, ...options }
          : cookieOrName;
        values.set(cookie.name, cookie);
      },
    };
  };
  const response = (location) => ({ location, cookies: cookies() });
  const { proxy } = load("proxy.ts", {
    "@supabase/ssr": {
      createServerClient: (_url, _key, options) => ({
        auth: {
          getUser: async () => {
            options.cookies.setAll([{ name: "session", value: "refreshed", options: { httpOnly: true } }]);
            return { data: { user: { id: "user" } }, error: null };
          },
          signOut: async () => {
            signOuts += 1;
            options.cookies.setAll([{ name: "session", value: "", options: { maxAge: 0 } }]);
          },
        },
        from: () => {
          const builder = query({});
          builder.single = async () => ({ data: profile, error: null });
          return builder;
        },
      }),
    },
    "next/server": { NextResponse: { next: () => response(), redirect: (url) => response(url.href) } },
    "@/lib/logger": logger,
    "@/lib/supabase/env": { getSupabaseEnv: () => ({ url: "https://example.test", anonKey: "test" }) },
  });
  return {
    run: (pathname) => proxy({
      nextUrl: { pathname }, url: `https://admin.test${pathname}`,
      cookies: { getAll: () => [], set() {} },
    }),
    signOuts: () => signOuts,
  };
}

for (const [profile, error] of [
  [{ role: "admin", status: "banned" }, "banned"],
  [{ role: "admin", status: "deleted" }, "forbidden"],
  [{ role: "admin", status: null }, "forbidden"],
  [{ role: "user", status: "active" }, "forbidden"],
]) {
  test(`${error} sessions visiting login are cleared instead of redirected into a loop`, async () => {
    const harness = proxyHarness(profile);
    const result = await harness.run("/login");
    assert.equal(result.location, `https://admin.test/login?error=${error}`);
    assert.equal(harness.signOuts(), 1);
    assert.equal(result.cookies.getAll()[0].value, "");
    assert.equal(result.cookies.getAll()[0].maxAge, 0);
  });
}

test("active admins keep refreshed session cookies when redirected from login", async () => {
  const harness = proxyHarness({ role: "admin", status: "active" });
  const result = await harness.run("/login");
  assert.equal(result.location, "https://admin.test/");
  assert.equal(result.cookies.getAll()[0].value, "refreshed");
  assert.equal(result.cookies.getAll()[0].httpOnly, true);
  assert.equal(harness.signOuts(), 0);
});
