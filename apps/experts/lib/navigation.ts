/** Only allow same-origin application paths, never protocol-relative URLs. */
export function safeReturnPath(
  value: string | null | undefined,
  fallback = "/home",
): string {
  if (
    typeof value !== "string" || !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(value)
  )
    return fallback;
  try {
    const decoded = decodeURIComponent(value);
    if (decoded.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(decoded))
      return fallback;
    const url = new URL(value, "https://experts.local");
    return url.origin === "https://experts.local" &&
      !url.pathname.startsWith("//")
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback;
  } catch {
    return fallback;
  }
}

/** Return destinations must leave the auth/onboarding flow, not loop into it. */
export function flowDestination(value?: string | null): string {
  const path = safeReturnPath(value);
  const pathname = path.split(/[?#]/)[0] ?? "/home";
  return ["/onboarding", "/login", "/signup", "/verify-phone", "/forgot-password", "/reset-password"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  ) ? "/home" : path;
}

export function withReturnPath(route: string, next?: string | null): string {
  return `${route}?next=${encodeURIComponent(flowDestination(next))}`;
}
