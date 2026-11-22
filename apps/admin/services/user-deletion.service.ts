import "server-only";
import { isOwnedStoragePath } from "@repo/experts-shared/access";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";

const logger = createLogger("user-deletion");

/** Delete Auth/DB data and then remove private/public user storage objects. */
export async function deleteUserAndFiles(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const [profileResult, resumesResult] = await Promise.all([
    admin.from("profiles").select("avatar_path").eq("id", userId).maybeSingle(),
    admin.from("resumes").select("path").eq("user_id", userId),
  ]);

  if (profileResult.error || resumesResult.error) {
    return { ok: false, error: "Could not load account files. No account was deleted; please retry." };
  }

  const avatarPath = profileResult.data?.avatar_path as
    string | null | undefined;
  const resumePaths = (resumesResult.data ?? [])
    .map((row) => row.path as string)
    .filter((path) => isOwnedStoragePath(userId, path));

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { ok: false, error: error.message };

  const cleanup = await Promise.all([
    isOwnedStoragePath(userId, avatarPath)
      ? admin.storage.from("avatars").remove([avatarPath])
      : Promise.resolve({ error: null }),
    resumePaths.length > 0
      ? admin.storage.from("resumes").remove(resumePaths)
      : Promise.resolve({ error: null }),
  ]);
  for (const result of cleanup) {
    if (result.error) {
      // The account is already deleted; log cleanup failure for operations
      // rather than reporting that deletion itself failed.
      logger.error("Deleted user storage cleanup failed", {
        userId,
        error: result.error,
      });
    }
  }
  return { ok: true };
}
