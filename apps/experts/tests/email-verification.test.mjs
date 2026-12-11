import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { registerHooks } from "node:module";
import process from "node:process";
import { test } from "node:test";

const mocks = {
  "server-only": "",
  "@/lib/logger": "export const createLogger = () => ({ warn() {}, error() {}, info() {} });",
  "@/lib/supabase/admin": "export const createAdminClient = () => globalThis.__verificationClient();",
  "@/services/storage.service": "export const sendEmail = () => { throw Error('Unexpected delivery'); };",
};
const hooks = registerHooks({ resolve(specifier, context, next) {
  if (Object.hasOwn(mocks, specifier)) return { url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`, shortCircuit: true };
  return next(specifier, context);
} });
const service = await import("../services/email-verification.service.ts");
hooks.deregister();

const member = "fixture", email = "member@example.test";
const fallback = randomUUID(), dedicated = ` ${randomUUID()} `;
for (const [name, settings, valid] of [
  ["blank dedicated", { EMAIL_VERIFICATION_SECRET: "", SUPABASE_SERVICE_ROLE_KEY: fallback }, false],
  ["whitespace dedicated", { EMAIL_VERIFICATION_SECRET: " \t", SUPABASE_SERVICE_ROLE_KEY: fallback }, false],
  ["both missing", {}, false],
  ["fallback only", { SUPABASE_SERVICE_ROLE_KEY: fallback }, true],
  ["dedicated", { EMAIL_VERIFICATION_SECRET: dedicated, SUPABASE_SERVICE_ROLE_KEY: fallback }, true],
]) {
  test(`verification signer: ${name}`, async (t) => {
    const original = process.env;
    process.env = { NEXT_PUBLIC_SITE_URL: "https://experts.example", ...settings };
    t.after(() => { process.env = original; delete globalThis.__verificationClient; });
    let clients = 0, writes = 0;
    globalThis.__verificationClient = () => {
      clients++;
      return {
        auth: { admin: { getUserById: () => ({ data: { user: { email } } }) } },
        from(table) {
          assert.equal(table, "profiles");
          return { update(fields) {
            assert.ok(Date.parse(fields.email_verified_at));
            return { eq(column, id) { assert.equal(column, "id"); assert.equal(id, member); writes++; return { error: null }; } };
          } };
        },
      };
    };
    assert.equal(service.isEmailVerificationConfigured(), valid);
    if (valid) {
      const token = service.createEmailVerificationToken(member, email);
      assert.deepEqual(await service.verifyEmailToken(token), { ok: true, userId: member });
      if (name === "dedicated") {
        process.env.EMAIL_VERIFICATION_SECRET = dedicated.trim();
        assert.deepEqual(await service.verifyEmailToken(token), { ok: false });
      }
      assert.equal(writes, 1);
    } else {
      assert.throws(() => service.createEmailVerificationToken(member, email), /not configured/);
      assert.equal((await service.sendEmailVerification(member, email)).ok, false);
      assert.deepEqual(await service.verifyEmailToken("unused"), { ok: false });
      assert.equal(clients, 0);
      assert.equal(writes, 0);
    }
  });
}
