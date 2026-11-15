import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminProfile } from "@/services/auth.service";

/** Redirects the signed-in admin to a 1-hour signed URL for a resume. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = createAdminClient();
  if (!admin) return NextResponse.redirect(new URL("/login?error=not_configured", _request.url));

  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.redirect(new URL("/login?error=forbidden", _request.url));
  }

  const { id } = await params;
  const { data: resume } = await admin
    .from("resumes")
    .select("path")
    .eq("id", id)
    .single();

  if (!resume) return NextResponse.redirect(new URL("/applications", _request.url));

  const { data: signed, error } = await admin.storage
    .from("resumes")
    .createSignedUrl(resume.path as string, 60 * 60);

  if (error || !signed) {
    return NextResponse.redirect(new URL("/applications", _request.url));
  }

  return NextResponse.redirect(signed.signedUrl);
}
