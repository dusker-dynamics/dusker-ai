import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { createLogger } from "@/lib/logger";
import { getSupabaseEnv } from "@/lib/supabase/env";

const logger = createLogger("admin-proxy");

/** Only the login page and the OAuth callback are open in the console. */
const OPEN_PATHS = ["/login", "/api/auth/callback"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Cron routes validate their own bearer secret; Vercel cannot supply a session.
  if (pathname === "/api/cron/deliveries" || pathname === "/api/cron/cleanup") return NextResponse.next();
  const env = getSupabaseEnv();

  if (!env) {
    if (pathname === "/login" || pathname.startsWith("/login/")) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/login?error=not_configured", request.url));
  }

  let response = NextResponse.next({ request });
  const redirectWithCookies = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  };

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

  // A transient network failure must not look like "signed out" — fail open
  // and let the console pages handle their own redirects.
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
      logger.warn("Proxy auth check returned an error", { pathname, name: error.name });
    }
  } catch (error) {
    logger.warn("Proxy auth check threw — failing open", { pathname, error });
    return response;
  }

  const isOpenPath = OPEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (isOpenPath && (!user || pathname !== "/login")) {
    return response;
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return redirectWithCookies(loginUrl);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (profileError) {
    // A failed profile read must not sign the admin out — pages handle it.
    logger.warn("Proxy profile fetch failed — failing open", {
      userId: user.id,
      name: profileError.name,
    });
    return response;
  }

  if (profile?.status === "banned") {
    await supabase.auth.signOut();
    return redirectWithCookies(new URL("/login?error=banned", request.url));
  }

  if (profile?.role !== "admin" || profile.status !== "active") {
    // End inactive/non-admin sessions so login and guarded pages cannot loop.
    await supabase.auth.signOut();
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "forbidden");
    return redirectWithCookies(loginUrl);
  }

  if (pathname === "/login") {
    return redirectWithCookies(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ico)$).*)",
  ],
};
