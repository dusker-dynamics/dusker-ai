"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import BookDemoButton from "@/components/pixel-perfect/book-demo-button";
import {
  navigation,
  primaryNavigationAction,
  type NavigationGroup,
} from "@/public/temp/navigation";

const isCurrentPath = (pathname: string, href: string) => {
  const path = href.split("#")[0] || "/";
  return path === "/" ? pathname === path : pathname.startsWith(path);
};

export function SiteHeader() {
  const pathname = usePathname();
  const [desktopGroup, setDesktopGroup] = useState<
    NavigationGroup["id"] | null
  >(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header className="bg-surface-raised/95 sticky top-0 z-50 border-b border-border">
      <div className="mx-auto flex h-[72px] w-full max-w-[1480px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="rounded-control inline-flex min-h-11 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="Dusker AI home"
        >
          <span className="grid size-8 place-items-center">
            <Image
              src="/brand/dusker-logo.png"
              alt=""
              width={30}
              height={30}
              className="brightness-0"
              priority
            />
          </span>
          <span className="font-wordmark text-wordmark tracking-wordmark font-semibold uppercase text-foreground">
            Dusker AI
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
          onKeyDown={(event) => {
            if (event.key === "Escape") setDesktopGroup(null);
          }}
        >
          {navigation.map((entry) => {
            if (entry.type === "link") {
              return (
                <Link
                  key={entry.item.href}
                  href={entry.item.href}
                  aria-current={
                    isCurrentPath(pathname, entry.item.href)
                      ? "page"
                      : undefined
                  }
                  className="group/nav-link rounded-control text-nav tracking-nav relative px-3.5 py-2.5 font-mono font-medium uppercase text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover/nav-link:after:scale-x-100 group-focus-visible/nav-link:after:scale-x-100 motion-reduce:after:transition-none">
                    {entry.item.label}
                  </span>
                </Link>
              );
            }

            const open = desktopGroup === entry.id;

            return (
              <div
                key={entry.id}
                className="relative"
                onMouseEnter={() => setDesktopGroup(entry.id)}
                onMouseLeave={() => setDesktopGroup(null)}
                onFocus={() => setDesktopGroup(entry.id)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setDesktopGroup(null);
                  }
                }}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`desktop-${entry.id}-menu`}
                  className="group/nav-trigger rounded-control text-nav tracking-nav inline-flex min-h-11 items-center gap-1.5 px-3.5 py-2.5 font-mono font-medium uppercase text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setDesktopGroup(open ? null : entry.id)}
                >
                  <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover/nav-trigger:after:scale-x-100 group-focus-visible/nav-trigger:after:scale-x-100 motion-reduce:after:transition-none">
                    {entry.label}
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={15}
                    strokeWidth={1.8}
                    className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open ? (
                  <div
                    id={`desktop-${entry.id}-menu`}
                    className="absolute left-1/2 top-full w-56 -translate-x-1/2 pt-2"
                  >
                    <div className="rounded-menu bg-surface-raised space-y-1 border border-border-strong p-1.5 shadow-menu">
                      {entry.items.map((item) => {
                        const itemActive = isCurrentPath(pathname, item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            aria-current={itemActive ? "page" : undefined}
                            className={`rounded-control flex min-h-12 items-center px-4 py-3 font-mono text-sm font-medium uppercase tracking-[0.06em] transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none ${itemActive ? "bg-surface-hover text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <BookDemoButton
            href={primaryNavigationAction.href}
            variant="sky"
            className="font-mono"
          >
            {primaryNavigationAction.label.toUpperCase()}
          </BookDemoButton>
        </div>

        <button
          type="button"
          className="rounded-menu grid size-11 place-items-center text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((open) => !open)}
        >
          <HugeiconsIcon
            icon={mobileOpen ? Cancel01Icon : Menu01Icon}
            size={24}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </button>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mobile-nav-enter bg-surface-raised fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto px-5 pb-8 pt-8 sm:px-8 lg:hidden"
        >
          <div className="mx-auto flex min-h-full max-w-2xl flex-col">
            <div className="divide-y divide-border border-y border-border">
              {navigation.map((entry) => {
                if (entry.type === "link") {
                  const active = isCurrentPath(pathname, entry.item.href);
                  return (
                    <Link
                      key={entry.item.href}
                      href={entry.item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMobileMenu}
                      className="flex min-h-16 items-center justify-between py-4 font-mono text-xl font-medium uppercase tracking-[0.05em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      {entry.item.label}
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        size={22}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </Link>
                  );
                }

                return (
                  <div key={entry.id} className="py-4">
                    <p className="flex min-h-10 items-center font-mono text-xl font-medium uppercase tracking-[0.05em] text-foreground">
                      {entry.label}
                    </p>

                    <div className="mt-2 grid gap-1">
                      {entry.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMobileMenu}
                          className="rounded-control flex min-h-12 items-center bg-surface px-4 py-3 font-mono text-sm font-medium uppercase tracking-[0.05em] text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-auto flex justify-end pt-10">
              <BookDemoButton
                href={primaryNavigationAction.href}
                variant="sky"
                className="font-mono"
                onNavigate={closeMobileMenu}
              >
                {primaryNavigationAction.label.toUpperCase()}
              </BookDemoButton>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
