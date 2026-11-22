/* eslint-disable turbo/no-undeclared-env-vars -- Synthetic test secrets, not build inputs. */
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import process from "node:process";
import { test } from "node:test";
import { GET, POST } from "../app/api/webhooks/whatsapp/route.ts";

test("WhatsApp handshake validates mode and token and returns plain challenge", async () => {
  const original = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN = "test-verify-token";
  try {
    const url = new URL("https://experts.dusker.ai/api/webhooks/whatsapp");
    url.searchParams.set("hub.mode", "subscribe");
    url.searchParams.set("hub.verify_token", "test-verify-token");
    url.searchParams.set("hub.challenge", "123456");
    const response = await GET(new Request(url));
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "123456");
    assert.equal(response.headers.get("content-type"), "text/plain");
    url.searchParams.set("hub.verify_token", "wrong");
    assert.equal((await GET(new Request(url))).status, 403);
    url.searchParams.set("hub.verify_token", "test-verify-token");
    url.searchParams.set("hub.mode", "wrong");
    assert.equal((await GET(new Request(url))).status, 403);
    url.searchParams.set("hub.mode", "subscribe");
    url.searchParams.delete("hub.challenge");
    assert.equal((await GET(new Request(url))).status, 403);
    delete process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
    assert.equal((await GET(new Request(url))).status, 503);
  } finally {
    if (original === undefined) delete process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
    else process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN = original;
  }
});

test("WhatsApp callbacks require the App Secret and an authentic raw-body signature", async () => {
  const original = process.env.META_APP_SECRET;
  process.env.META_APP_SECRET = "test-app-secret";
  const body = JSON.stringify({ object: "whatsapp_business_account", entry: [] });
  const signature = `sha256=${createHmac("sha256", "test-app-secret").update(body).digest("hex")}`;
  const request = (value, payload = body) => new Request("https://example.com/api/webhooks/whatsapp", {
    method: "POST",
    headers: value ? { "x-hub-signature-256": value } : {},
    body: payload,
  });
  try {
    assert.equal((await POST(request(signature))).status, 200);
    assert.equal((await POST(request(signature, `${body} `))).status, 401);
    assert.equal((await POST(request(undefined))).status, 401);
    assert.equal((await POST(request("sha256=bad"))).status, 401);
    delete process.env.META_APP_SECRET;
    assert.equal((await POST(request(signature))).status, 503);
  } finally {
    if (original === undefined) delete process.env.META_APP_SECRET;
    else process.env.META_APP_SECRET = original;
  }
});
