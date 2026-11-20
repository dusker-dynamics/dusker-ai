"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

/** Carry the exact list/filter context into detail pages without global storage. */
export function RecordLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const returnTo = `${pathname}${search.size ? `?${search}` : ""}`;
  const url = new URL(href, "https://admin.local");
  url.searchParams.set("returnTo",returnTo);
  return <Link href={`${url.pathname}${url.search}`} className={cn("underline-offset-4 hover:underline",className)}>{children}</Link>;
}
