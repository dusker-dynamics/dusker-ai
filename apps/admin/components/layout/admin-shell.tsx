"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Menu } from "@base-ui/react/menu";
import { HugeiconsIcon } from "@hugeicons/react";
import { Home01Icon, Briefcase01Icon, UserGroupIcon, File01Icon, Money01Icon, UserAdd01Icon, Delete02Icon, Clock01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { initials } from "@repo/experts-shared/format";
import { adminSignOutAction } from "@/app/login/actions";
import { DuskerBrand, DuskerMark } from "@/components/ui/brand";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar } from "@/components/ui/shadcn/sidebar";
import { TooltipProvider } from "@/components/ui/shadcn/tooltip";

const GROUPS = [
  { label: "Recruiting", items: [{ href: "/", label: "Overview", icon: Home01Icon }, { href: "/opportunities", label: "Opportunities", icon: Briefcase01Icon }, { href: "/applications", label: "Applications", icon: File01Icon }, { href: "/users", label: "Users", icon: UserGroupIcon }] },
  { label: "Operations", items: [{ href: "/earnings", label: "Earnings", icon: Money01Icon }, { href: "/referrals", label: "Referrals", icon: UserAdd01Icon }] },
  { label: "Administration", items: [{ href: "/deletions", label: "Deletion requests", icon: Delete02Icon }, { href: "/audit", label: "Audit log", icon: Clock01Icon }] },
];
type ShellProps = { profile: { full_name: string; email: string; avatar_path: string | null }; children: React.ReactNode };

export function AdminShell(props: ShellProps) { return <TooltipProvider><SidebarProvider><AdminWorkspace {...props} /></SidebarProvider></TooltipProvider>; }

function AdminWorkspace({ profile, children }: ShellProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  useEffect(() => { setOpenMobile(false); }, [pathname, setOpenMobile]);
  const current = GROUPS.flatMap(group => group.items).find(item => item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`));
  const detail = pathname.split("/").filter(Boolean).length > 1;
  return <>
    <a href="#admin-content" className="admin-skip-link">Skip to content</a>
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-20 flex-row items-center justify-between border-b border-sidebar-border group-data-[collapsible=icon]:h-14">
        <Link href="/" aria-label="Dusker Admin overview" className="px-2 group-data-[collapsible=icon]:hidden"><DuskerBrand /><span className="ml-6 block text-xs text-muted-foreground">Admin console</span></Link>
        <Link href="/" aria-label="Dusker Admin overview" className="hidden min-h-11 w-8 items-center justify-center rounded-control group-data-[collapsible=icon]:flex"><DuskerMark size={25} /></Link>
        <SidebarTrigger className="size-11 rounded-control md:hidden" aria-label="Close navigation" />
      </SidebarHeader>
      <SidebarContent className="py-2"><nav aria-label="Admin navigation" className="flex flex-col gap-2">
        {GROUPS.map(group => <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu className="gap-1">
            {group.items.map(item => {
              const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return <SidebarMenuItem key={item.href}>
                <SidebarMenuButton render={<Link href={item.href} />} isActive={active} tooltip={item.label} aria-current={active ? "page" : undefined} className="h-11 rounded-control px-3 text-sm md:h-9">
                  <HugeiconsIcon icon={item.icon} size={18} aria-hidden="true" /><span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>;
            })}
          </SidebarMenu></SidebarGroupContent>
        </SidebarGroup>)}
      </nav></SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border"><SidebarMenu><SidebarMenuItem><Menu.Root>
        <Menu.Trigger render={<SidebarMenuButton size="lg" className="h-14 rounded-control text-sm group-data-[collapsible=icon]:p-0!" />} aria-label="Admin account menu"><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-control border border-border-strong bg-background text-xs font-medium">{initials(profile.full_name || profile.email)}</span><span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden"><span className="block truncate text-sm font-medium">{profile.full_name || "Admin"}</span><span className="block truncate text-xs text-muted-foreground">{profile.email}</span></span><HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden="true" className="group-data-[collapsible=icon]:hidden" /></Menu.Trigger>
        <Menu.Portal><Menu.Positioner side="top" align="start" sideOffset={8} className="z-50"><Menu.Popup className="w-64 rounded-menu border border-border bg-popover p-1 shadow-menu outline-none"><p className="truncate px-3 py-3 text-xs text-muted-foreground">{profile.email}</p><Menu.Item onClick={() => { void adminSignOutAction(); }} className="flex min-h-11 cursor-pointer items-center rounded-control px-3 text-sm text-destructive outline-none focus:bg-muted">Sign out</Menu.Item></Menu.Popup></Menu.Positioner></Menu.Portal>
      </Menu.Root></SidebarMenuItem></SidebarMenu></SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <SidebarInset className="min-w-0">
      <header className="platform-header sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3"><SidebarTrigger className="size-11 rounded-control md:size-9" /><span aria-hidden="true" className="h-4 w-px bg-border" /><nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm"><Link href={current?.href ?? "/"} className={detail ? "text-muted-foreground hover:text-foreground" : "font-medium"}>{current?.label ?? "Console"}</Link>{detail ? <><span aria-hidden="true" className="text-muted-foreground">/</span><span className="truncate font-medium" aria-current="page">{pathname.endsWith("/new") ? "Create opportunity" : "Details"}</span></> : null}</nav></div>
        <span className="hidden text-xs text-muted-foreground sm:block">Dusker Experts administration</span>
      </header>
      <div id="admin-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">{children}</div>
    </SidebarInset>
  </>;
}
