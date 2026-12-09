"use client";

import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  Menu01Icon,
  Database01Icon,
  ChartHistogramIcon,
  BookOpen01Icon,
  File01Icon,
  Building03Icon,
  Briefcase01Icon,
  Mail01Icon,
  Shield01Icon,
  CpuIcon,
  Layers01Icon,
  CodeIcon,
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

const menuDetails = {
  "Agent evaluation": {
    icon: Shield01Icon,
    description: "See where your agent stands.",
  },
  "Enterprise agents": {
    icon: CpuIcon,
    description: "Built around your real workflows.",
  },
  "Fine-tuning": {
    icon: Layers01Icon,
    description: "Close the gaps in capability.",
  },
  Monitoring: {
    icon: ChartHistogramIcon,
    description: "Protect quality with every release.",
  },
  Datasets: {
    icon: Database01Icon,
    description: "Expert-built tasks. Open samples.",
  },
  Benchmarks: {
    icon: ChartHistogramIcon,
    description: "Real attempts. Inspectable results.",
  },
  Research: {
    icon: BookOpen01Icon,
    description: "The methods behind the evidence.",
  },
  Blogs: {
    icon: File01Icon,
    description: "Ideas and field notes from Dusker.",
  },
  About: { icon: Building03Icon, description: "The people behind the work." },
  Careers: {
    icon: Briefcase01Icon,
    description: "Help make AI more reliable.",
  },
  Contact: {
    icon: Mail01Icon,
    description: "Bring us your next hard problem.",
  },
};

const menuFeatures = {
  solutions: {
    title: "From a task to a trustworthy agent.",
    text: "One partner, across the lifecycle.",
    href: "/solutions",
    action: "Explore our solutions",
  },
  explore: {
    title: "Look inside a real evaluation.",
    text: "The task, the attempt, the verdict.",
    href: "/benchmarks",
    action: "Inspect the evidence",
  },
  company: {
    title: "Expertise is the starting point.",
    text: "Meet the team building the evidence.",
    href: "/company/about",
    action: "Get to know Dusker",
  },
};

export function SiteHeader() {
  const pathname = usePathname();
  const [desktopGroup, setDesktopGroup] = useState<
    NavigationGroup["id"] | null
  >(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<NavigationGroup["id"] | null>(
    null,
  );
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
      if (desktop.matches) {
        setMobileOpen(false);
        setDesktopGroup(null);
      }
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
      data-mobile-open={mobileOpen}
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
      <div
        className={`${styles.frame} relative z-10 mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]`}
      >
        <BrandLogo />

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
                className={styles.menuGroup}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setDesktopGroup(entry.id);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse" && !event.currentTarget.querySelector("a:focus-visible")) {
                    setDesktopGroup((group) => group === entry.id ? null : group);
                  }
                }}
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
                    className={styles.megaPosition}
                    data-menu={entry.id}
                  >
                    <div className={styles.megaMenu}>
                      <div className={styles.menuLinks}>
                        <p className={styles.menuEyebrow}>{entry.label}</p>
                        <div className={styles.menuLinkGrid}>
                          {entry.items.map((item) => {
                            const itemActive = isCurrentPath(
                              pathname,
                              item.href,
                            );
                            const detail =
                              menuDetails[
                                item.label as keyof typeof menuDetails
                              ];
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                aria-current={itemActive ? "page" : undefined}
                                onClick={() => setDesktopGroup(null)}
                                className={styles.dropdownLink}
                              >
                                <span className={styles.menuIcon}>
                                  <HugeiconsIcon
                                    icon={detail?.icon ?? File01Icon}
                                    size={21}
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className={styles.menuLinkCopy}>
                                  <strong>{item.label}</strong>
                                  <small>{detail?.description}</small>
                                </span>
                                <HugeiconsIcon
                                  icon={ArrowUpRight01Icon}
                                  size={14}
                                  aria-hidden="true"
                                  className={styles.menuLinkArrow}
                                />
                              </Link>
                            );
                          })}
                        </div>
                        <div className={styles.menuBottom}>
                          <Link
                            href={
                              entry.id === "company"
                                ? "/company/contact"
                                : "/datasets/explore"
                            }
                            onClick={() => setDesktopGroup(null)}
                          >
                            {entry.id === "company"
                              ? "Talk to our team"
                              : "Explore public tasks"}{" "}
                            <span aria-hidden="true">↗</span>
                          </Link>
                        </div>
                      </div>
                      <Link
                        className={styles.menuFeature}
                        href={menuFeatures[entry.id].href}
                        onClick={() => setDesktopGroup(null)}
                      >
                        <div className={styles.menuArt} aria-hidden="true">
                          <div>
                            <HugeiconsIcon icon={CodeIcon} size={17} />
                            <span>instruction.md</span>
                            <i />
                          </div>
                          <div>
                            <HugeiconsIcon icon={CpuIcon} size={17} />
                            <span>environment/</span>
                            <i />
                          </div>
                          <div>
                            <HugeiconsIcon icon={Shield01Icon} size={17} />
                            <span>verifier/grade.json</span>
                            <i />
                          </div>
                        </div>
                        <strong>{menuFeatures[entry.id].title}</strong>
                        <p>{menuFeatures[entry.id].text}</p>
                        <span>
                          {menuFeatures[entry.id].action}
                          <HugeiconsIcon
                            icon={ArrowUpRight01Icon}
                            size={15}
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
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
          onClick={() => {
            setDesktopGroup(null);
            setMobileOpen((open) => !open);
          }}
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
          className={styles.mobileNavigation}
        >
          <div className={styles.mobileInner}>
            <p className={styles.mobileIntro}>REAL WORK. RELIABLE AI.</p>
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
                  <div key={entry.id} className={styles.mobileGroup}>
                    <button
                      type="button"
                      className={styles.mobileGroupToggle}
                      aria-expanded={mobileGroup === entry.id}
                      aria-controls={`mobile-${entry.id}-links`}
                      onClick={() =>
                        setMobileGroup(
                          mobileGroup === entry.id ? null : entry.id,
                        )
                      }
                    >
                      {entry.label}
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={19}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileGroup === entry.id && (
                      <div
                        id={`mobile-${entry.id}-links`}
                        className={styles.mobileGroupLinks}
                      >
                        {entry.items.map((item) => {
                          const detail =
                            menuDetails[item.label as keyof typeof menuDetails];
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              aria-current={
                                isCurrentPath(pathname, item.href)
                                  ? "page"
                                  : undefined
                              }
                              onClick={closeMobileMenu}
                              className={styles.mobileDetailLink}
                            >
                              <span className={styles.menuIcon}>
                                <HugeiconsIcon
                                  icon={detail?.icon ?? File01Icon}
                                  size={20}
                                  aria-hidden="true"
                                />
                              </span>
                              <span>
                                <strong>{item.label}</strong>
                                <small>{detail?.description}</small>
                              </span>
                              <HugeiconsIcon
                                icon={ArrowUpRight01Icon}
                                size={15}
                                aria-hidden="true"
                              />
                            </Link>
                          );
                        })}
                      </div>
                    )}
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
