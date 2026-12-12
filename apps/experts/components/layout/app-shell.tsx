"use client";

import Link from "next/link";
import { ThemeSelect } from "@repo/ui/theme-select";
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
import { DuskerBrand, DuskerMark } from "@/components/ui/brand";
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
  defaultOpen: boolean;
  profile: ShellProfile;
  notifications: NotificationItem[];
  unreadCount: number;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={props.defaultOpen}>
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
    (item) =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`) ||
      (item.href === "/explore" &&
        (pathname === "/" || pathname.startsWith("/jobs/"))),
  );
  const pageTitle =
    (pathname.startsWith("/jobs/") ? "Opportunity details" : current?.label) ??
    (pathname.startsWith("/apply") ? "Application" : "Application details");

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-(--platform-header-height) shrink-0 flex-row items-center justify-between border-b border-border px-3 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Link
            href="/home"
            aria-label="Dusker Experts home"
            title="Dusker Experts home"
            onClick={() => setOpenMobile(false)}
            className="flex min-w-0 items-center gap-2 whitespace-nowrap"
          >
            <span className="hidden size-8 items-center justify-center group-data-[collapsible=icon]:flex">
              <DuskerMark size={22} />
            </span>
            <span className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
              <DuskerBrand markSize={22} />
              <span className="border-l border-sidebar-border pl-2 text-xs text-muted-foreground">
                Experts platform
              </span>
            </span>
          </Link>
          <SidebarTrigger className="md:hidden" aria-label="Close navigation" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
              Workspace
            </SidebarGroupLabel>
            <nav aria-label="Main navigation">
              <SidebarMenu className="gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = current?.href === item.href;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={
                          <Link
                            href={item.href}
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                        aria-label={item.label}
                        isActive={active}
                        aria-current={
                          pathname === item.href
                            ? "page"
                            : active
                              ? "location"
                              : undefined
                        }
                        tooltip={item.label}
                      >
                        <HugeiconsIcon
                          icon={item.icon}
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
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
        <SidebarFooter className="h-14 shrink-0 justify-center border-t border-sidebar-border py-0">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<SidebarMenuButton size="lg" tooltip="Account menu" />}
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
        <header className="sticky top-0 z-20 flex h-(--platform-header-height) shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger />
            <span className="h-4 w-px bg-border" aria-hidden="true" />
            <span className="truncate text-sm font-medium">{pageTitle}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeSelect />
            <NotificationBell items={notifications} unreadCount={unreadCount} />
          </div>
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
        <div
          id="main-content"
          className="min-w-0 flex-1 outline-none"
          tabIndex={-1}
        >
          {children}
        </div>
        <footer className="mt-auto flex h-14 shrink-0 items-center border-t border-border px-4 text-xs text-muted-foreground sm:px-8">
          Dusker Experts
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
      <span className="group-data-[collapsible=icon]:hidden">
        {initials(profile.full_name || profile.email)}
      </span>
      <HugeiconsIcon
        icon={UserIcon}
        className="hidden group-data-[collapsible=icon]:block"
      />
    </span>
  );
}
