import assert from "node:assert/strict";
import { test } from "node:test";
import { cronAuthorized, deliveryContent, drainDeliveries, enqueueEmail, sendDurableEmail } from "../src/delivery.ts";

test("scheduled endpoints reject missing, malformed and incorrect bearer secrets", () => {
  const secret = "a".repeat(64);
  assert.equal(cronAuthorized(null, secret), false);
  assert.equal(cronAuthorized(`Bearer ${secret}`, undefined), false);
  assert.equal(cronAuthorized("Bearer short", "short"), false);
  assert.equal(cronAuthorized(`Basic ${secret}`, secret), false);
  assert.equal(cronAuthorized(`Bearer ${"b".repeat(64)}`, secret), false);
  assert.equal(cronAuthorized(`Bearer ${secret}`, secret), true);
});

test("decision mail escapes title, body and note instead of injecting HTML", () => {
  const rendered = deliveryContent({ heading: "Accepted", title: "<script>x</script>", body: "<b>hello</b>", note: '<img src="x">' });
  assert.ok(rendered.subject.includes("<script>")); // Plain-text subject, not HTML.
  assert.ok(!rendered.html.includes("<script>"));
  assert.ok(rendered.html.includes("&lt;script&gt;"));
  assert.ok(!rendered.html.includes("<img"));
  assert.throws(() => deliveryContent({}), /invalid_payload/);
});

test("enqueue retains a stable caller key and reports database admission failure", async () => {
  const input = { key: "stable-key", userId: "u", to: "to@example.test", kind: "test", subject: "Hello", html: "<p>Hello</p>" };
  const db = { rpc: async (name, args) => {
    assert.equal(name, "enqueue_delivery");
    assert.equal(args.p_key, "stable-key");
    assert.equal(args.p_payload.to, input.to);
    return { data: "job-id", error: null };
  } };
  assert.equal(await enqueueEmail(db, input), "job-id");
  await assert.rejects(enqueueEmail({ rpc: async () => ({ error: {} }) }, input), /Could not queue/);
});

test("delivery uses provider idempotency and lease acknowledgement, with sanitized retries", async () => {
  const original = globalThis.fetch;
  const finishes = [];
  const job = { id: "job-id", user_id: "user-id", lease_token: "lease-id", attempts: 1, payload: { heading: "In review", body: "Reviewing" } };
  const db = { rpc: async (name, args) => {
    if (name === "claim_delivery") return { data: [job], error: null };
    if (name === "prepare_delivery_recipient") return { data: "to@example.test", error: null };
    assert.equal(name, "finish_delivery");
    finishes.push(args);
    return { data: true, error: null };
  } };
  const options = { db, apiKey: "private-key", getRecipient: async () => "to@example.test", id: job.id };
  try {
    globalThis.fetch = async (url, request) => {
      assert.equal(url, "https://api.resend.com/emails");
      assert.equal(request.headers["Idempotency-Key"], "delivery/job-id");
      assert.equal(request.headers.Authorization, "Bearer private-key");
      assert.ok(!request.body.includes("private-key"));
      return globalThis.Response.json({ id: "resend-id" });
    };
    assert.equal((await drainDeliveries(options)).sent, 1);
    assert.equal(finishes[0].p_lease, "lease-id");
    assert.equal(finishes[0].p_success, true);
    assert.equal(finishes[0].p_provider_id, "resend-id");
    globalThis.fetch = async () => globalThis.Response.json({ message: "secret raw provider message" }, { status: 429 });
    assert.equal((await drainDeliveries(options)).retried, 1);
    assert.equal(finishes[1].p_error, "resend_http_429");
    assert.ok(!JSON.stringify(finishes).includes("secret raw"));
    globalThis.fetch = async () => { throw new Error("sensitive network error"); };
    assert.equal((await drainDeliveries(options)).retried, 1);
    assert.equal(finishes[2].p_error, "delivery_exception");
    assert.equal((await drainDeliveries({ ...options, apiKey: null })).processed, 0);
    assert.equal(finishes.length, 3);
    job.attempts = 8;
    assert.equal((await drainDeliveries(options)).failed, 1);
    job.attempts = 1;
    const staleDb = { rpc: async (name) => ({ data: name === "claim_delivery" ? [job] : name === "prepare_delivery_recipient" ? "to@example.test" : false, error: null }) };
    globalThis.fetch = async () => globalThis.Response.json({ id: "resend-id" });
    assert.equal((await drainDeliveries({ ...options, db: staleDb })).leaseLost, 1);
    globalThis.fetch = async () => { throw new Error("A stale lease must never send"); };
    const lostDb = { rpc: async (name) => {
      assert.notEqual(name, "finish_delivery");
      return { data: name === "claim_delivery" ? [job] : null, error: null };
    } };
    const lost = await drainDeliveries({ ...options, db: lostDb });
    assert.equal(lost.leaseLost, 1);
    assert.equal(lost.retried, 0);
    await assert.rejects(drainDeliveries({ ...options, db: { rpc: async () => ({ data: null, error: {} }) } }), /Could not claim/);
    await assert.rejects(drainDeliveries({ ...options, db: { rpc: async (name) => name === "claim_delivery" ? { data: [job], error: null } : { data: null, error: {} } } }), /Could not record/);
  } finally { globalThis.fetch = original; }
});

test("queue admission remains successful even when the immediate worker fails", async () => {
  const input = { key: "durable", userId: "u", to: "to@example.test", kind: "verification", subject: "Hello", html: "Hello" };
  const options = { apiKey: "private-key", input, db: { rpc: async (name) =>
    name === "enqueue_delivery" ? { data: "job-id", error: null } : { data: null, error: {} } } };
  assert.deepEqual(await sendDurableEmail(options), { sent: false, queued: true });
  await assert.rejects(sendDurableEmail({ ...options, db: { rpc: async () => ({ data: null, error: {} }) } }), /Could not queue/);
});
