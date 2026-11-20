import { redirect } from "next/navigation";

/** Existing bookmarks now lead to the on-demand verification controls. */
export default function VerifyEmailPage() {
  redirect("/profile?tab=account");
}
