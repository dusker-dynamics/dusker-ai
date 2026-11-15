"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { initials } from "@repo/experts-shared/format";
import { adminSignOutAction } from "@/app/login/actions";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/users", label: "Users" },
  { href: "/applications", label: "Applications" },
  { href: "/earnings", label: "Earnings" },
  { href: "/referrals", label: "Referrals" },
  { href: "/deletions", label: "Deletion requests" },
  { href: "/audit", label: "Audit log" },
];

export function AdminShell({
  profile,
  children,
}: {
  profile: { full_name: string; email: string; avatar_path: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar px-3 py-5 lg:flex">
        <div className="flex flex-col gap-6">
          <div className="px-2">
            <p className="font-wordmark text-wordmark tracking-wordmark">Dusker</p>
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Admin console</p>
          </div>
          <nav aria-label="Console" className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-11 items-center rounded-control px-3 text-sm transition-colors",
                    active
                      ? "bg-surface-hover font-medium text-foreground"
                      : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3 px-2">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground" aria-hidden="true">
            {initials(profile.full_name || profile.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{profile.full_name || "Admin"}</p>
            <p className="truncate text-xs text-subtle-foreground">{profile.email}</p>
          </div>
          <form action={adminSignOutAction}>
            <button
              type="submit"
              className="rounded-control px-2 py-2 text-[13px] text-destructive hover:bg-surface-hover"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 lg:hidden">
          <p className="font-wordmark text-wordmark tracking-wordmark">Dusker Admin</p>
          <nav className="flex gap-1 overflow-x-auto" aria-label="Console mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-control px-2 py-2 text-[13px] text-muted-foreground hover:bg-surface-hover"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
