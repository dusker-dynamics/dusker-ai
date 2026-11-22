/** Deny missing/unknown states as well as explicitly banned accounts. */
export function isActiveAdmin(
  profile: { role?: unknown; status?: unknown } | null | undefined,
): boolean {
  return profile?.role === "admin" && profile.status === "active";
}

/** Storage metadata is user-controlled; privileged callers must recheck it. */
export function isOwnedStoragePath(ownerId: string, path: unknown): path is string {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(ownerId)) {
    return false;
  }
  if (typeof path !== "string" || !path.startsWith(`${ownerId}/`)) return false;
  // Reject ambiguous URL/path normalization before handing paths to Storage.
  if (/[\\%?#]/.test(path) || [...path].some((char) => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)) return false;
  return path.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..");
}
