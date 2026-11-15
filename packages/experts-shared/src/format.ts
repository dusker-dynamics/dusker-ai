/**
 * Formatting helpers shared by both apps.
 */

import { CURRENCIES, type Currency, type PayUnit } from "./constants";

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

function currencySymbol(currency: Currency): string {
  return CURRENCIES.find((c) => c.value === currency)?.symbol ?? "$";
}

/** "$20 – $80 per hour" / "₹500 per task" */
export function formatPay(
  payMin: number | null | undefined,
  payMax: number | null | undefined,
  currency: Currency,
  payUnit: PayUnit,
): string {
  const symbol = currencySymbol(currency);
  const unit =
    payUnit === "hour" ? "hour" : payUnit === "task" ? "task" : "year";
  const fmt = (n: number) =>
    `${symbol}${n.toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
  if (payMin != null && payMax != null && payMax > payMin) {
    return `${fmt(payMin)} – ${fmt(payMax)} per ${unit}`;
  }
  if (payMin != null) return `${fmt(payMin)} per ${unit}`;
  return `Up to ${fmt(payMax ?? 0)} per ${unit}`;
}

export function formatMoney(amount: number, currency: Currency): string {
  return `${currencySymbol(currency)}${amount.toLocaleString(
    currency === "INR" ? "en-IN" : "en-US",
  )}`;
}

/** "11/01/26" style short date (Mercor-like). */
export function formatShortDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
  });
}

export function formatLongDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "Posted 4 days ago" style relative time. */
export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

/** "12:30" → "12:30pm" */
export function formatTime(value: string | null | undefined): string {
  if (!value) return "";
  const parts = value.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1] ?? 0);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")}${suffix}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
