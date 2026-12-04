/* eslint-disable turbo/no-undeclared-env-vars -- Synthetic test credentials. */
import assert from "node:assert/strict";
import process from "node:process";
import { test } from "node:test";
import { generateOtp, getWhatsAppOtpConfig, hashOtp, sendWhatsAppOtp } from "../lib/whatsapp-otp.ts";

const config = { accessToken: "test-access-token", phoneNumberId: "123456", templateName: "duskerexpertsotp", language: "en", secret: "x".repeat(64) };

test("OTP generation and keyed hashing bind codes to the account and phone", () => {
  for (let i = 0; i < 100; i++) assert.match(generateOtp(), /^\d{6}$/);
  const hash = hashOtp(config.secret, "user-a", "+919876543210", "123456");
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(hash, hashOtp(config.secret, "user-a", "+919876543210", "123456"));
  assert.notEqual(hash, hashOtp(config.secret, "user-b", "+919876543210", "123456"));
  assert.notEqual(hash, hashOtp(config.secret, "user-a", "+919876543211", "123456"));
  assert.notEqual(hash, hashOtp("another-secret", "user-a", "+919876543210", "123456"));
  assert.notEqual(hash, hashOtp(config.secret, "user-a", "+919876543210", "654321"));
});

test("configuration fails closed when secrets or template settings are absent", () => {
  const values = {
    WHATSAPP_ACCESS_TOKEN: config.accessToken, WHATSAPP_PHONE_NUMBER_ID: config.phoneNumberId,
    WHATSAPP_OTP_TEMPLATE_NAME: config.templateName, WHATSAPP_OTP_TEMPLATE_LANGUAGE: config.language,
    WHATSAPP_OTP_SECRET: config.secret,
  };
  const original = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  try {
    Object.assign(process.env, values);
    assert.deepEqual(getWhatsAppOtpConfig(), config);
    for (const key of Object.keys(values)) {
      delete process.env[key];
      assert.equal(getWhatsAppOtpConfig(), null, key);
      process.env[key] = values[key];
    }
    process.env.WHATSAPP_OTP_SECRET = "short";
    assert.equal(getWhatsAppOtpConfig(), null);
    process.env.WHATSAPP_OTP_SECRET = config.secret;
    process.env.WHATSAPP_PHONE_NUMBER_ID = "../wrong";
    assert.equal(getWhatsAppOtpConfig(), null);
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("Cloud API sends the code in both body and Copy code button without exposing credentials", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "https://graph.facebook.com/v24.0/123456/messages");
      assert.equal(options.headers.Authorization, "Bearer test-access-token");
      assert.equal(options.method, "POST");
      assert.ok(options.signal instanceof AbortSignal);
      const body = JSON.parse(options.body);
      assert.equal(body.to, "919876543210");
      assert.equal(body.messaging_product, "whatsapp");
      assert.equal(body.type, "template");
      assert.equal(body.template.name, "duskerexpertsotp");
      assert.equal(body.template.language.code, "en");
      assert.deepEqual(body.template.components, [
        { type: "body", parameters: [{ type: "text", text: "012345" }] },
        { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: "012345" }] },
      ]);
      assert.ok(!options.body.includes(config.accessToken));
      return Response.json({ messages: [{ id: "wamid.test" }] });
    };
    await sendWhatsAppOtp(config, "+919876543210", "012345");
    globalThis.fetch = async () => Response.json({ error: { message: "private details" } }, { status: 401 });
    await assert.rejects(sendWhatsAppOtp(config, "+919876543210", "012345"), { message: "WhatsApp API returned HTTP 401" });
    globalThis.fetch = async () => Response.json({});
    await assert.rejects(sendWhatsAppOtp(config, "+919876543210", "012345"), /did not accept/);
    globalThis.fetch = async () => { throw new Error("network unavailable"); };
    await assert.rejects(sendWhatsAppOtp(config, "+919876543210", "012345"), /network unavailable/);
  } finally { globalThis.fetch = original; }
});
