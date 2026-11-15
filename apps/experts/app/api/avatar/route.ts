import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Redirects to the public URL for an avatar or listing image.
 * Path shape: {user_id}/{file} inside the avatars bucket, or
 * {listing}/{file} inside listing-media. Buckets are public (read-only).
 */
export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("p");
  const bucket = request.nextUrl.searchParams.get("b") === "listing-media" ? "listing-media" : "avatars";
  const env = getSupabaseEnv();

  if (!path || !env || path.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const url = `${env.url}/storage/v1/object/public/${bucket}/${path}`;
  return NextResponse.redirect(url, { status: 302 });
}
