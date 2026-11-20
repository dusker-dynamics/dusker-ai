"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  navigation,
  primaryNavigationAction,
  type NavigationGroup,
} from "@/config/navigation";
import styles from "./site-header.module.css";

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
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!desktopGroup) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      )
        setDesktopGroup(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [desktopGroup]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 8);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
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
    <header
      ref={headerRef}
      className={`${styles.header} sticky top-0 z-50 isolate bg-transparent`}
      data-scrolled={scrolled}
      onKeyDown={(event) => {
        if (!mobileOpen || event.key !== "Tab") return;
        const elements = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "a[href], button:not([disabled])",
          ),
        ].filter((element) => element.getClientRects().length > 0);
        const first = elements[0];
        const last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <div className="site-header-blur" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="relative z-10 mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <Link
          href="/"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:justify-self-start"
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
          <span className="font-wordmark text-lg font-medium uppercase tracking-[0.08em] text-foreground">
            Dusker AI
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-1 lg:flex xl:gap-3"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              const trigger =
                event.currentTarget.querySelector<HTMLButtonElement>(
                  'button[aria-expanded="true"]',
                );
              setDesktopGroup(null);
              trigger?.focus();
            }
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
                  className={styles.navItem}
                >
                  <span>{entry.item.label}</span>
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
                  className={styles.navItem}
                  onClick={() => setDesktopGroup(open ? null : entry.id)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowDown") return;
                    event.preventDefault();
                    setDesktopGroup(entry.id);
                    requestAnimationFrame(() =>
                      document
                        .getElementById(`desktop-${entry.id}-menu`)
                        ?.querySelector<HTMLAnchorElement>("a")
                        ?.focus(),
                    );
                  }}
                >
                  <span>{entry.label}</span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open ? (
                  <div
                    id={`desktop-${entry.id}-menu`}
                    className="absolute left-1/2 top-full w-60 -translate-x-1/2 pt-3"
                  >
                    <div className="rounded-panel border border-border bg-background p-2 shadow-[0_8px_24px_rgb(36_36_34/0.06)]">
                      <p className="px-3 pb-2 pt-3 font-mono text-[11px] text-muted-foreground">
                        {entry.label}
                      </p>
                      {entry.items.map((item) => {
                        const itemActive = isCurrentPath(pathname, item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            aria-current={itemActive ? "page" : undefined}
                            onClick={() => setDesktopGroup(null)}
                            className={`${styles.dropdownLink} flex min-h-11 items-center justify-between gap-4 rounded-control px-3 py-2.5 text-[13px] hover:bg-surface/50 focus-visible:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${itemActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                          >
                            {item.label}
                            <HugeiconsIcon
                              icon={ArrowRight01Icon}
                              size={14}
                              aria-hidden="true"
                            />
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

        <div className="hidden lg:block lg:justify-self-end">
          <Link
            href={primaryNavigationAction.href}
            className={styles.contactAction}
          >
            <span className={styles.contactLabel}>
              {primaryNavigationAction.label}
            </span>
            <span className={styles.contactArrow}>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>

        <button
          ref={mobileToggleRef}
          type="button"
          className="grid size-11 shrink-0 place-items-center rounded-[4px] text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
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
          className="mobile-nav-enter fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-background px-5 pb-8 pt-8 sm:px-8 lg:hidden"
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
                      className="flex min-h-16 items-center justify-between py-4 text-base font-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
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
                    <p className="flex min-h-10 items-center font-mono text-xs text-subtle-foreground">
                      {entry.label}
                    </p>

                    <div className="mt-2 grid gap-2">
                      {entry.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={
                            isCurrentPath(pathname, item.href)
                              ? "page"
                              : undefined
                          }
                          onClick={closeMobileMenu}
                          className="flex min-h-12 items-center rounded-[4px] px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-auto flex pt-10">
              <Link
                href={primaryNavigationAction.href}
                className={`${styles.contactAction} min-h-12 w-full`}
                onClick={closeMobileMenu}
              >
                <span className={styles.contactLabel}>
                  {primaryNavigationAction.label}
                </span>
                <span className={styles.contactArrow}>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
