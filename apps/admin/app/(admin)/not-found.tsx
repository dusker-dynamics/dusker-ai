import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function AdminNotFound() {
  return <div className="admin-page"><section className="flex max-w-xl flex-col items-start gap-4 rounded-panel border border-border bg-surface-raised p-6"><h1 className="admin-page-title">Record not found</h1><p className="text-sm leading-6 text-muted-foreground">This record may have been removed, or you may no longer have access to it.</p><Link href="/" className={buttonClass("secondary","md")}>Back to overview</Link></section></div>;
}
