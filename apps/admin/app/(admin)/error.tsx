"use client";

import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="admin-page"><section role="alert" className="flex max-w-xl flex-col gap-4 rounded-panel border border-border bg-surface-raised p-6"><h1 className="admin-page-title">Could not load this page</h1><p className="text-sm leading-6 text-muted-foreground">Please try again. If the problem continues, return to the overview and reopen the record.</p><div className="flex flex-wrap gap-2"><Button onClick={reset}>Try again</Button><Link href="/" className={buttonClass("secondary","md")}>Back to overview</Link></div></section></div>;
}
