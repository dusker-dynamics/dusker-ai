"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { initials } from "@repo/experts-shared/format";
import { cn } from "@/lib/utils";
import { NotificationBell, type NotificationItem } from "./notification-bell";
import { DuskerBrand } from "@/components/ui/brand";
import { signOutAction } from "@/app/(auth)/actions";

const NAV_ITEMS = [
  {
    href: "/explore",
    label: "Explore",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    ),
  },
  {
    href: "/home",
    label: "Home",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
      </svg>
    ),
  },
];

export type ShellProfile = {
  full_name: string;
  email: string;
  avatar_path: string | null;
  role: string;
  email_verified_at: string | null;
};

export function AppShell({
  profile,
  notifications,
  unreadCount,
  children,
}: {
  profile: ShellProfile;
  notifications: NotificationItem[];
  unreadCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isUserAdmin = profile.role === "admin";
  const showEmailNudge = !profile.email_verified_at;

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors",
              active
                ? "bg-surface-hover font-medium text-foreground"
                : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userMenu = (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-expanded={menuOpen}
        className="flex min-h-11 w-full items-center gap-3 rounded-control px-2 hover:bg-surface-hover"
      >
        <Avatar name={profile.full_name} path={profile.avatar_path} />
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="truncate text-sm font-medium text-foreground">
            {profile.full_name || "Your profile"}
          </span>
          <span className="w-full truncate text-left text-xs text-subtle-foreground">
            {profile.email}
          </span>
        </span>
      </button>
      {menuOpen ? (
        <div className="absolute bottom-14 left-0 z-40 w-64 overflow-hidden rounded-menu border border-border bg-popover shadow-menu">
          <p className="border-b border-border px-4 py-3 text-xs text-subtle-foreground">
            Signed in as {profile.email}
          </p>
          {isUserAdmin ? (
            <a
              href={process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3002"}
              className="block px-4 py-2.5 text-sm text-foreground hover:bg-surface-hover"
            >
              Admin console
            </a>
          ) : null}
          <a href="/profile" className="block px-4 py-2.5 text-sm hover:bg-surface-hover">
            Settings
          </a>
          <form action={signOutAction}>
            <button
              type="submit"
              className="w-full px-4 py-2.5 text-left text-sm text-destructive hover:bg-surface-hover"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar px-3 py-5 lg:flex">
        <div className="flex flex-col gap-6">
          <Link
            href="/explore"
            aria-label="Dusker Experts home"
            className="inline-flex px-2"
          >
            <DuskerBrand name="Dusker Experts" />
          </Link>
          {nav}
        </div>
        {userMenu}
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <Link href="/explore" aria-label="Dusker Experts home" className="inline-flex">
          <DuskerBrand name="Dusker" />
        </Link>
        <div className="flex items-center gap-1">
          <NotificationBell items={notifications} unreadCount={unreadCount} />
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex size-11 items-center justify-center"
          >
            <Avatar name={profile.full_name} path={profile.avatar_path} small />
          </Link>
        </div>
      </div>
      <div className="h-14 lg:hidden" aria-hidden="true" />

      <div className="flex min-w-0 flex-1 flex-col">
        {showEmailNudge ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-surface px-5 py-2 text-[13px]">
            <span className="text-muted-foreground">
              Your email isn&apos;t verified yet.
            </span>
            <Link
              href="/verify-email"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Verify now
            </Link>
          </div>
        ) : null}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

function Avatar({
  name,
  path,
  small,
}: {
  name: string;
  path: string | null;
  small?: boolean;
}) {
  const size = small ? "size-8" : "size-9";
  if (path) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/avatar?p=${encodeURIComponent(path)}`}
        alt={name || "Profile"}
        className={cn(size, "rounded-full object-cover")}
      />
    );
  }
  return (
    <span
      className={cn(
        size,
        "flex shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground",
        small && "text-xs",
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
