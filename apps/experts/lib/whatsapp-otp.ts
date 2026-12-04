import { createHmac, randomInt } from "node:crypto";

export type WhatsAppOtpConfig = {
  accessToken: string;
  phoneNumberId: string;
  templateName: string;
  language: string;
  secret: string;
};

/** Only used by server services; never expose credentials or codes to clients. */
export function getWhatsAppOtpConfig(): WhatsAppOtpConfig | null {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.WHATSAPP_OTP_TEMPLATE_NAME;
  const language = process.env.WHATSAPP_OTP_TEMPLATE_LANGUAGE;
  const secret = process.env.WHATSAPP_OTP_SECRET;
  if (!accessToken || !phoneNumberId || !templateName || !language || !secret || secret.length < 32) return null;
  if (!/^\d+$/.test(phoneNumberId)) return null;
  return { accessToken, phoneNumberId, templateName, language, secret };
}

export function generateOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(secret: string, userId: string, phone: string, code: string): string {
  return createHmac("sha256", secret).update(JSON.stringify([userId, phone, code])).digest("hex");
}

export async function sendWhatsAppOtp(config: WhatsAppOtpConfig, phone: string, code: string): Promise<void> {
  const response = await fetch(`https://graph.facebook.com/v24.0/${config.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.accessToken}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone.replace(/^\+/, ""),
      type: "template",
      template: {
        name: config.templateName,
        language: { code: config.language },
        components: [
          { type: "body", parameters: [{ type: "text", text: code }] },
          { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: code }] },
        ],
      },
    }),
  });
  // Never log Meta's response body: it may contain personal data or secrets.
  if (!response.ok) throw new Error(`WhatsApp API returned HTTP ${response.status}`);
  const result = await response.json();
  if (!Array.isArray(result.messages) || !result.messages[0]?.id) {
    throw new Error("WhatsApp API did not accept the message");
  }
}
