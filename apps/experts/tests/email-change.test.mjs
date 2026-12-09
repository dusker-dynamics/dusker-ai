import assert from "node:assert/strict";
import { test } from "node:test";
import { requestEmailChange } from "../lib/email-change.ts";

const redirect = "https://experts.example/api/auth/callback?next=%2Fprofile";

function fixture({ before = "old@example.com", after = before, error = null, signedIn = true } = {}) {
  const updates = [];
  const verifications = [];
  const auth = {
    async getUser() {
      return { data: { user: signedIn ? { id: "user", email: before } : null }, error: null };
    },
    async updateUser(attributes, options) {
      updates.push({ attributes, options });
      return { data: { user: { id: "user", email: after } }, error };
    },
  };
  const run = () => requestEmailChange(auth, "new@example.com", redirect, async (...args) => {
    verifications.push(args);
  });
  return { run, updates, verifications };
}

test("pending secure email change preserves verification and uses the confirmation callback", async () => {
  const state = fixture();
  assert.deepEqual(await state.run(), { ok: true });
  assert.deepEqual(state.updates, [{
    attributes: { email: "new@example.com" },
    options: { emailRedirectTo: redirect },
  }]);
  assert.deepEqual(state.verifications, []);
});

test("immediate effective address change requests platform verification", async () => {
  const state = fixture({ after: "New@Example.com" });
  assert.deepEqual(await state.run(), { ok: true });
  assert.deepEqual(state.verifications, [["user", "new@example.com"]]);
});

test("requesting the same address does not clear verification", async () => {
  const state = fixture({ before: "NEW@example.com", after: "new@example.com" });
  assert.deepEqual(await state.run(), { ok: true });
  assert.deepEqual(state.verifications, []);
});

test("failed or unauthenticated requests never change verification", async () => {
  const failed = fixture({ error: { message: "Rate limited" } });
  assert.deepEqual(await failed.run(), { ok: false, error: "Rate limited" });
  assert.deepEqual(failed.verifications, []);
  const anonymous = fixture({ signedIn: false });
  assert.deepEqual(await anonymous.run(), { ok: false, error: "Please sign in again." });
  assert.deepEqual(anonymous.updates, []);
});

test("immediate-change verification failures are not reported as success", async () => {
  const auth = {
    async getUser() {
      return { data: { user: { id: "user", email: "old@example.com" } }, error: null };
    },
    async updateUser() {
      return { data: { user: { id: "user", email: "new@example.com" } }, error: null };
    },
  };
  await assert.rejects(
    requestEmailChange(auth, "new@example.com", redirect, async () => {
      throw new Error("Verification delivery failed");
    }),
    /Verification delivery failed/,
  );
});
