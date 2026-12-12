"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Menu } from "@base-ui/react/menu";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  Briefcase01Icon,
  UserGroupIcon,
  UserIcon,
  File01Icon,
  Money01Icon,
  UserAdd01Icon,
  Delete02Icon,
  Clock01Icon,
  ArrowDown01Icon,
} from "@hugeicons/core-free-icons";
import { initials } from "@repo/experts-shared/format";
import { ThemeSelect } from "@repo/ui/theme-select";
import { adminSignOutAction } from "@/app/login/actions";
import { DuskerBrand, DuskerMark } from "@/components/ui/brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/shadcn/sidebar";
import { TooltipProvider } from "@/components/ui/shadcn/tooltip";

const GROUPS = [
  {
    label: "Workspace",
    items: [{ href: "/", label: "Overview", icon: Home01Icon }],
  },
  {
    label: "Recruiting",
    items: [
      { href: "/opportunities", label: "Opportunities", icon: Briefcase01Icon },
      { href: "/applications", label: "Applications", icon: File01Icon },
      { href: "/users", label: "Users", icon: UserGroupIcon },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/earnings", label: "Earnings", icon: Money01Icon },
      { href: "/referrals", label: "Referrals", icon: UserAdd01Icon },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/deletions", label: "Deletion requests", icon: Delete02Icon },
      { href: "/audit", label: "Audit log", icon: Clock01Icon },
    ],
  },
];
const DETAIL_LABELS: Record<string, string> = {
  "/applications": "Application review",
  "/users": "User profile",
  "/opportunities": "Listing details",
};
type ShellProps = {
  profile: { full_name: string; email: string; avatar_path: string | null };
  children: React.ReactNode;
};

export function AdminShell(props: ShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminWorkspace {...props} />
      </SidebarProvider>
    </TooltipProvider>
  );
}

function AdminWorkspace({ profile, children }: ShellProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);
  const current = GROUPS.flatMap((group) => group.items).find((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const detail = pathname.split("/").filter(Boolean).length > 1;
  return (
    <>
      <a href="#admin-content" className="admin-skip-link">
        Skip to content
      </a>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-(--platform-header-height) shrink-0 flex-row items-center justify-between border-b border-border px-3 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Link
            href="/"
            aria-label="Dusker Admin overview"
            title="Dusker Admin overview"
            onClick={() => setOpenMobile(false)}
            className="flex min-w-0 items-center gap-2 whitespace-nowrap"
          >
            <span className="hidden size-8 items-center justify-center group-data-[collapsible=icon]:flex">
              <DuskerMark size={22} />
            </span>
            <span className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
              <DuskerBrand markSize={22} />
              <span className="border-l border-sidebar-border pl-2 text-xs text-muted-foreground">
                Admin console
              </span>
            </span>
          </Link>
          <SidebarTrigger className="md:hidden" aria-label="Close navigation" />
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Admin navigation" className="flex flex-col gap-1">
            {GROUPS.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
                  {group.label}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1">
                    {group.items.map((item) => {
                      const active =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);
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
                            tooltip={item.label}
                            aria-current={active ? "page" : undefined}
                          >
                            <HugeiconsIcon
                              icon={item.icon}
                              size={18}
                              aria-hidden="true"
                            />
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.label}
                            </span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <Menu.Root>
                <Menu.Trigger
                  render={
                    <SidebarMenuButton size="lg" tooltip="Admin account menu" />
                  }
                  aria-label="Admin account menu"
                >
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
                  <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                    <span className="block truncate text-sm font-medium">
                      {profile.full_name || "Admin"}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {profile.email}
                    </span>
                  </span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={16}
                    aria-hidden="true"
                    className="group-data-[collapsible=icon]:hidden"
                  />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner
                    side="top"
                    align="start"
                    sideOffset={8}
                    className="z-50"
                  >
                    <Menu.Popup className="w-64 rounded-menu border border-border bg-popover p-1 shadow-menu outline-none">
                      <p className="truncate px-3 py-3 text-xs text-muted-foreground">
                        {profile.email}
                      </p>
                      <Menu.Item
                        onClick={() => {
                          void adminSignOutAction();
                        }}
                        className="flex min-h-11 cursor-pointer items-center rounded-control px-3 text-sm text-destructive outline-none focus:bg-muted"
                      >
                        Sign out
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-30 flex h-(--platform-header-height) shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger />
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-sm"
            >
              <Link
                href={current?.href ?? "/"}
                aria-current={detail ? undefined : "page"}
                className={
                  detail
                    ? "hidden text-muted-foreground transition-colors hover:text-foreground sm:block"
                    : "truncate font-medium"
                }
              >
                {current?.label ?? "Console"}
              </Link>
              {detail && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden text-muted-foreground sm:block"
                  >
                    /
                  </span>
                  <span className="truncate font-medium" aria-current="page">
                    {pathname.endsWith("/new")
                      ? "New opportunity"
                      : (DETAIL_LABELS[current?.href ?? ""] ?? "Details")}
                  </span>
                </>
              )}
            </nav>
          </div>
          <ThemeSelect />
        </header>
        <div
          id="admin-content"
          tabIndex={-1}
          className="min-w-0 flex-1 outline-none"
        >
          {children}
        </div>
      </SidebarInset>
    </>
  );
}
