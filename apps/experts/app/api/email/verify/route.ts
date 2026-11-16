import { NextResponse, type NextRequest } from "next/server";
import { verifyEmailToken } from "@/services/email-verification.service";

/** Verification-link landing: stamps the flag, then back to the profile. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const token = searchParams.get("token") ?? "";

  const result = await verifyEmailToken(token);
  const status = result.ok ? "1" : "0";
  return NextResponse.redirect(`${origin}/profile?emailVerified=${status}`);
}
