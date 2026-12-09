type AuthUser = { id: string; email?: string };
type AuthError = { message: string } | null;

/** Pending secure email changes must not invalidate the current address. */
export async function requestEmailChange(
  auth: {
    getUser(): Promise<{ data: { user: AuthUser | null }; error: AuthError }>;
    updateUser(
      attributes: { email: string },
      options: { emailRedirectTo: string },
    ): Promise<{ data: { user: AuthUser | null }; error: AuthError }>;
  },
  email: string,
  emailRedirectTo: string,
  onImmediateChange: (userId: string, email: string) => Promise<void>,
): Promise<{ ok: boolean; error?: string }> {
  const current = await auth.getUser();
  if (current.error || !current.data.user) {
    return { ok: false, error: "Please sign in again." };
  }
  const result = await auth.updateUser({ email }, { emailRedirectTo });
  if (result.error) return { ok: false, error: result.error.message };
  if (!result.data.user) return { ok: false, error: "Could not request the email change." };

  const normalize = (value?: string) => value?.trim().toLowerCase();
  // Deployments without Supabase email-change confirmation change the
  // effective address immediately and need platform verification now.
  if (
    normalize(result.data.user.email) === normalize(email) &&
    normalize(current.data.user.email) !== normalize(email)
  ) {
    await onImmediateChange(result.data.user.id, email);
  }
  return { ok: true };
}
