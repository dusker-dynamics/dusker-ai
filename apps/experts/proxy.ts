import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { createLogger } from "@/lib/logger";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { safeReturnPath, withReturnPath } from "@/lib/navigation";

const logger = createLogger("proxy");

/** Routes reachable without an account. */
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/jobs",
  "/explore",
  "/banned",
  "/not-configured",
  "/api/auth/callback",
  "/api/avatar",
  "/api/phone",
  "/api/email",
];

/**
 * Session required, but exempt from the onboarding/phone gates — these
 * routes ARE the gates.
 */
const FLOW_PATHS = ["/onboarding", "/verify-phone"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isFlowPath(pathname: string): boolean {
  return FLOW_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isAuthPage(pathname: string): boolean {
  return ["/login", "/signup", "/forgot-password"].includes(pathname);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Meta cannot supply a user session; the webhook authenticates itself.
  if (pathname === "/api/webhooks/whatsapp") return NextResponse.next();
  const env = getSupabaseEnv();

  // Platform not configured yet: only public routes exist.
  if (!env) {
    if (isPublic(pathname) || pathname === "/") return NextResponse.next();
    return NextResponse.redirect(new URL("/not-configured", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Auth check: a transient network failure (AuthRetryableFetchError) must
  // NOT look like "signed out" — fail open and let the page handle it, so a
  // campus-wifi blip doesn't bounce signed-in users to /login.
  let user: { id: string } | null = null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (!error) {
      user = data.user;
    } else if (error.name === "AuthSessionMissingError") {
      // Not signed in — the normal anonymous state, not a failure.
    } else if (
      error.name === "AuthRetryableFetchError" ||
      (error as { status?: number }).status === 0
    ) {
      logger.warn("Proxy auth check hit a network error — failing open", {
        pathname,
        name: error.name,
      });
      return response;
    } else {
      logger.warn("Proxy auth check returned an error", {
        pathname,
        name: error.name,
      });
    }
  } catch (error) {
    logger.warn("Proxy auth check threw — failing open", { pathname, error });
    return response;
  }

  if (!user) {
    if (isPublic(pathname)) return response;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Signed-in users skip auth pages (they land on the first gate or home).
  if (isAuthPage(pathname)) {
    return NextResponse.redirect(
      new URL(
        safeReturnPath(request.nextUrl.searchParams.get("next")),
        request.url,
      ),
    );
  }

  // Public listing pages need no profile checks.
  if (isPublic(pathname)) return response;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "status, role, phone_verified_at, onboarding_step, onboarding_completed_at",
    )
    .eq("id", user.id)
    .single();

  if (profile?.status === "banned") {
    return NextResponse.redirect(new URL("/banned", request.url));
  }

  if (!profile) return response;

  // The gate routes manage their own state (completed users are bounced
  // home by the onboarding index page).
  if (isFlowPath(pathname)) return response;
  // Draft preparation is allowed before prerequisites; submission validates
  // the active account, completed onboarding and verified phone in the DB.
  if (pathname.startsWith("/apply/") || pathname.startsWith("/applications/") || pathname === "/profile") return response;

  // Enforce the three-step onboarding before anything else (Q5).
  if (!profile.onboarding_completed_at) {
    return NextResponse.redirect(new URL(withReturnPath("/onboarding", pathname + request.nextUrl.search), request.url));
  }

  // After onboarding, an unverified phone still blocks the product.
  if (!profile.phone_verified_at) {
    const verifyUrl = new URL("/onboarding/phone", request.url);
    verifyUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(verifyUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ico)$).*)",
  ],
};
