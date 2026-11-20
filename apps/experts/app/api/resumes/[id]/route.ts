import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getResumeSignedUrl } from "@/services/storage.service";

export const dynamic = "force-dynamic";

/**
 * Owner-only resume viewer: resolves a short-lived signed URL for the resume's
 * private storage object and redirects to it. Keeping this as a route (rather
 * than a server-rendered URL) means links never go stale and can be opened in
 * a new tab straight from the profile.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  if (!supabase) {
    return new NextResponse("Platform is not configured.", { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/profile", request.url));
  }

  const { id } = await params;
  const { data } = await supabase
    .from("resumes")
    .select("path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data?.path) {
    return new NextResponse("Resume not found.", { status: 404 });
  }

  const url = await getResumeSignedUrl(data.path);
  if (!url) {
    return new NextResponse("Could not open this resume.", { status: 500 });
  }

  return NextResponse.redirect(url);
}
