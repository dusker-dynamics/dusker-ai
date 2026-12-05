/** Provider-independent durable delivery runner. Call only from trusted server code. */
import { createHash, timingSafeEqual } from "node:crypto";
export type DeliveryDatabase = {
  rpc(name: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
};

type Job = {
  id: string;
  user_id: string;
  lease_token: string;
  attempts: number;
  payload: Record<string, unknown>;
};

export function cronAuthorized(header: string | null, secret: string | undefined): boolean {
  // Fail closed if deployment secrets are absent or accidentally empty.
  if (!secret || secret.length < 32 || !header) return false;
  return timingSafeEqual(createHash("sha256").update(header).digest(),
    createHash("sha256").update(`Bearer ${secret}`).digest());
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

export function deliveryContent(payload: Record<string, unknown>): { subject: string; html: string } {
  if (typeof payload.subject === "string" && typeof payload.html === "string") {
    return { subject: payload.subject, html: payload.html };
  }
  if (typeof payload.heading !== "string" || typeof payload.body !== "string") throw new Error("invalid_payload");
  const title = typeof payload.title === "string" ? payload.title : "";
  const note = typeof payload.note === "string" ? payload.note : "";
  return {
    subject: `${payload.heading}${title ? ` — ${title}` : ""}`,
    html: `<h2>${escapeHtml(payload.heading)}</h2>${title ? `<p>Regarding <strong>${escapeHtml(title)}</strong>:</p>` : ""}<p>${escapeHtml(payload.body)}</p>${note ? `<p><em>${escapeHtml(note)}</em></p>` : ""}<p>Dusker Experts</p>`,
  };
}

export async function enqueueEmail(db: DeliveryDatabase, input: {
  userId: string; to: string; kind: string; subject: string; html: string; key: string;
}): Promise<string> {
  const { data, error } = await db.rpc("enqueue_delivery", {
    p_key: input.key, p_user_id: input.userId, p_kind: input.kind,
    p_payload: { to: input.to, subject: input.subject, html: input.html },
  });
  if (error || typeof data !== "string") throw new Error("Could not queue email");
  return data;
}

export async function drainDeliveries(options: {
  db: DeliveryDatabase;
  apiKey: string | null;
  getRecipient: (userId: string) => Promise<string | null>;
  maxJobs?: number;
  id?: string;
}) {
  const totals = { processed: 0, sent: 0, retried: 0, failed: 0, leaseLost: 0, configured: Boolean(options.apiKey) };
  if (!options.apiKey) return totals;
  const limit = Math.min(20, Math.max(1, options.maxJobs ?? 10));
  for (let index = 0; index < limit; index++) {
    const claimed = await options.db.rpc("claim_delivery", { p_id: options.id ?? null });
    if (claimed.error) throw new Error("Could not claim delivery");
    const job = (claimed.data as Job[] | null)?.[0];
    if (!job) break;
    totals.processed++;
    let success = false;
    let reason = "delivery_exception";
    let email: string | null = null;
    let providerId: string | null = null;
    try {
      email = typeof job.payload.to === "string" ? job.payload.to : await options.getRecipient(job.user_id);
      if (!email) throw new Error("recipient_unavailable");
      const content = deliveryContent(job.payload);
      const prepared = await options.db.rpc("prepare_delivery_recipient", {
        p_id: job.id, p_lease: job.lease_token, p_email: email,
      });
      if (prepared.error) throw new Error("Could not prepare delivery");
      if (typeof prepared.data !== "string") {
        totals.leaseLost++;
        if (options.id) break;
        continue;
      }
      email = prepared.data;
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiKey}`, "Content-Type": "application/json",
          "Idempotency-Key": `delivery/${job.id}`,
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({ from: "Dusker Experts <noreply@dusker.ai>", to: [email], ...content }),
      });
      if (response.ok) {
        const result = await response.json();
        if (typeof result.id !== "string") throw new Error("invalid_provider_response");
        providerId = result.id;
        success = true;
      } else reason = `resend_http_${response.status}`;
    } catch {
      // Never store raw provider errors, message bodies, codes or credentials.
    }
    const finished = await options.db.rpc("finish_delivery", {
      p_id: job.id, p_lease: job.lease_token, p_success: success,
      p_error: success ? null : reason, p_email: email, p_provider_id: providerId,
    });
    if (finished.error) throw new Error("Could not record delivery result");
    if (finished.data !== true) totals.leaseLost++;
    else if (success) totals.sent++;
    else if (job.attempts >= 8) totals.failed++;
    else totals.retried++;
    if (options.id) break;
  }
  return totals;
}

export async function sendDurableEmail(options: {
  db: DeliveryDatabase;
  apiKey: string | null;
  input: { userId: string; to: string; kind: string; subject: string; html: string; key: string };
}): Promise<{ sent: boolean; queued: boolean }> {
  const id = await enqueueEmail(options.db, options.input);
  try {
    const result = await drainDeliveries({
      db: options.db, apiKey: options.apiKey, id, maxJobs: 1,
      getRecipient: async () => options.input.to,
    });
    return { sent: result.sent === 1, queued: true };
  } catch {
    // Admission already committed. A transient worker error must not tell the
    // caller nothing was queued or encourage creating another notification.
    return { sent: false, queued: true };
  }
}
