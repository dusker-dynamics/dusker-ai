import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

const writes = [];
const mocks = {
  "server-only": "",
  "next/cache": "export function revalidatePath() {}",
  "@/lib/logger": "export const createLogger = () => ({ error() {} });",
  "@/lib/supabase/admin": "export const createAdminClient = () => null;",
  "@/lib/supabase/server": "export const createClient = () => globalThis.__communicationsClient;",
};
globalThis.__communicationsClient = {
  auth: { getUser: () => ({ data: { user: { id: "member" } } }) },
  from: table => ({ upsert: row => { writes.push({ table, row }); return { error: null }; } }),
};
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (Object.hasOwn(mocks, specifier)) return { url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`, shortCircuit: true };
    if (specifier === "@/services/profile.service") return next(new URL("../services/profile.service.ts", import.meta.url).href, context);
    if (specifier.startsWith("./") && context.parentURL?.includes("/experts-shared/src/")) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { saveCommunicationsAction } = await import("../app/(user)/profile/actions.ts");
hooks.deregister();

test("communication settings write all nine database columns in either opt-out state", async () => {
  for (const on of [true, false]) {
    assert.deepEqual(await saveCommunicationsAction({
      lookingForWork: on, channelEmail: !on, channelSms: on, typeFullTime: !on,
      typePartTime: on, typeReferral: !on, notifyJobs: on, notifyUpdates: !on, unsubscribeAll: on,
    }), { ok: true });
    assert.deepEqual(writes.splice(0), [{ table: "communication_prefs", row: {
      user_id: "member", looking_for_work: on, channel_email: !on, channel_sms: on, type_full_time: !on,
      type_part_time: on, type_referral: !on, notify_jobs: on, notify_updates: !on, unsubscribe_all: on,
    } }]);
  }
});
