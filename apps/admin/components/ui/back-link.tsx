"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function BackLink({ fallback, label }: { fallback: string; label: string }) {
  const search = useSearchParams();
  const value = search.get("returnTo");
  const href = value && (value === fallback || value.startsWith(`${fallback}?`)) && !/[\\\u0000-\u001f]/.test(value) ? value : fallback;
  return <Link href={href} className="inline-flex min-h-9 items-center gap-2 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"><span aria-hidden="true">←</span>{label}</Link>;
}
