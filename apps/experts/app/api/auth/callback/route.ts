import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createLogger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { safeReturnPath } from "@/lib/navigation";

const logger = createLogger("auth-callback");

/**
 * Supabase OAuth / email-confirmation code exchange. Whatever comes through
 * here (Google sign-in or a Supabase confirmation link) proves control of
 * the email address, so the profile's email_verified_at gets stamped.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/home";
  const safeNext = safeReturnPath(next);

  if (!code) {
    logger.warn("Callback without a code");
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/not-configured`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    logger.warn("Code exchange failed", { message: error.message });
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  // Email is verified by this flow; stamp the platform flag (service role).
  const { data } = await supabase.auth.getUser();
  const admin = createAdminClient();
  if (data.user && admin) {
    await admin
      .from("profiles")
      .update({ email_verified_at: new Date().toISOString() })
      .eq("id", data.user.id);
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
