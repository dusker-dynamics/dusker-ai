/** Only allow same-origin application paths, never protocol-relative URLs. */
export function safeReturnPath(
  value: string | null | undefined,
  fallback = "/home",
): string {
  if (
    !value ||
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
