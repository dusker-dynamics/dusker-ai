import { createHmac, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

/** Meta's subscription handshake must return the challenge as plain text. */
export async function GET(request: Request) {
  const token = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  if (!token) return new Response("Webhook not configured", { status: 503 });

  const params = new URL(request.url).searchParams;
  const challenge = params.get("hub.challenge");
  if (
    params.get("hub.mode") !== "subscribe" ||
    params.get("hub.verify_token") !== token ||
    !challenge
  ) {
    return new Response("Forbidden", { status: 403 });
  }

  return new Response(challenge, {
    headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" },
  });
}

/** Authenticate callbacks independently of the subscription verify token. */
export async function POST(request: Request) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 503 });

  const signature = request.headers.get("x-hub-signature-256") ?? "";
  if (!/^sha256=[a-f0-9]{64}$/.test(signature)) {
    return new Response("Invalid signature", { status: 401 });
  }

  const body = await request.text();
  const expected = createHmac("sha256", secret).update(body).digest();
  const supplied = Buffer.from(signature.slice(7), "hex");
  if (!timingSafeEqual(expected, supplied)) {
    return new Response("Invalid signature", { status: 401 });
  }

  // Setup-only receiver: acknowledge events without storing personal message
  // data. Delivery tracking and OTP sending/verification are not wired yet.
  return new Response("EVENT_RECEIVED");
}
