"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initials } from "@repo/experts-shared/format";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  Home01Icon,
  UserIcon,
  Notification01Icon,
  ArrowDown01Icon,
} from "@hugeicons/core-free-icons";
import { NotificationBell, type NotificationItem } from "./notification-bell";
import { DuskerBrand } from "@/components/ui/brand";
import { signOutAction } from "@/app/(auth)/actions";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/shadcn/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/shadcn/dropdown-menu";

const NAV_ITEMS = [
  { href: "/home", label: "Home", icon: Home01Icon },
  { href: "/explore", label: "Opportunities", icon: Search01Icon },
  { href: "/profile", label: "Profile", icon: UserIcon },
  { href: "/notifications", label: "Notifications", icon: Notification01Icon },
];

export type ShellProfile = {
  full_name: string;
  email: string;
  avatar_path: string | null;
  role: string;
  email_verified_at: string | null;
};

export function AppShell(props: {
  profile: ShellProfile;
  notifications: NotificationItem[];
  unreadCount: number;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <ShellContent {...props} />
    </SidebarProvider>
  );
}

function ShellContent({
  profile,
  notifications,
  unreadCount,
  children,
}: Parameters<typeof AppShell>[0]) {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);
  const current = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const pageTitle =
    current?.label ??
    (pathname.startsWith("/apply") ? "Application" : "Application details");

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-20 justify-center px-4 group-data-[collapsible=icon]:px-2">
          <Link
            href="/home"
            aria-label="Dusker Experts home"
            className="flex min-h-11 items-center gap-3 overflow-hidden"
          >
            <span className="hidden size-8 shrink-0 items-center justify-center group-data-[collapsible=icon]:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/dusker-logo.png"
                alt=""
                width={28}
                height={28}
                className="brightness-0"
              />
            </span>
            <span className="group-data-[collapsible=icon]:hidden">
              <DuskerBrand name="Dusker" />
              <span className="ml-10 block text-xs text-muted-foreground">
                Experts platform
              </span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="px-3 group-data-[collapsible=icon]:px-2">
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <nav aria-label="Main navigation">
              <SidebarMenu className="gap-2">
                {NAV_ITEMS.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        aria-current={active ? "page" : undefined}
                        tooltip={item.label}
                        className="h-11 gap-3 rounded-control px-3 text-sm"
                      >
                        <HugeiconsIcon
                          icon={item.icon}
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                        {item.href === "/notifications" && unreadCount > 0 ? (
                          <span className="ml-auto text-xs group-data-[collapsible=icon]:hidden">
                            {unreadCount}
                          </span>
                        ) : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:p-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex min-h-12 w-full items-center gap-3 rounded-control p-2 text-left hover:bg-sidebar-accent group-data-[collapsible=icon]:p-0"
              aria-label="Open account menu"
            >
              <Avatar profile={profile} />
              <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <span className="block truncate text-sm font-medium">
                  {profile.full_name || "Your account"}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {profile.email}
                </span>
              </span>
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={16}
                className="shrink-0 group-data-[collapsible=icon]:hidden"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={isMobile ? "top" : "right"}
              align="end"
              className="w-64 rounded-menu p-1"
            >
              <p className="truncate px-3 py-3 text-xs text-muted-foreground">
                {profile.email}
              </p>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={<Link href="/profile?tab=account" />}
                className="min-h-11 text-sm"
              >
                Account settings
              </DropdownMenuItem>
              {profile.role === "admin" ? (
                <DropdownMenuItem
                  render={
                    <a
                      href={
                        process.env.NEXT_PUBLIC_ADMIN_URL ??
                        "http://localhost:3002"
                      }
                    />
                  }
                  className="min-h-11 text-sm"
                >
                  Admin console
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  void signOutAction();
                }}
                variant="destructive"
                className="min-h-11 text-sm"
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <SidebarTrigger className="size-11 rounded-control" />
            <span className="h-4 w-px bg-border" aria-hidden="true" />
            <span className="truncate text-sm font-medium">{pageTitle}</span>
          </div>
          <NotificationBell items={notifications} unreadCount={unreadCount} />
        </header>
        {!profile.email_verified_at ? (
          <div
            role="status"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-surface px-4 py-3 text-sm sm:px-8"
          >
            <span className="text-muted-foreground">
              Verify your email to keep your account up to date.
            </span>
            <Link
              href="/profile?tab=account"
              className="font-medium underline underline-offset-4"
            >
              Verify email
            </Link>
          </div>
        ) : null}
        <main id="main-content" className="min-w-0 flex-1" tabIndex={-1}>
          {children}
        </main>
        <footer className="mt-auto border-t border-border px-4 py-4 text-xs text-muted-foreground sm:px-8">
          Dusker Experts · Your expertise, put to work.
        </footer>
      </SidebarInset>
    </>
  );
}

function Avatar({ profile }: { profile: ShellProfile }) {
  return profile.avatar_path ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/avatar?p=${encodeURIComponent(profile.avatar_path)}`}
      alt=""
      className="size-8 shrink-0 rounded-control object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-control border border-border-strong bg-background text-xs font-medium"
    >
      {initials(profile.full_name || profile.email)}
    </span>
  );
}
