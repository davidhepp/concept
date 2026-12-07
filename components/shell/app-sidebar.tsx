"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminNavigation } from "@/components/admin/admin-navigation";
import { UserMenu } from "./user-menu";
import { Brand } from "@/components/brand/brand";
import { tools, overviewNavigation, isNavigationActive } from "@/lib/tools";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

function SidebarView({ pathname }: { pathname: string }) {
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar>
      <SidebarHeader className="p-5">
        <Link
          href="/dashboard"
          aria-label="Concept overview"
          onClick={() => setOpenMobile(false)}
          className="rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Brand />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={pathname === overviewNavigation.href}
                  render={<Link href={overviewNavigation.href} />}
                  aria-current={
                    pathname === overviewNavigation.href ? "page" : undefined
                  }
                  onClick={() => setOpenMobile(false)}
                >
                  <overviewNavigation.icon aria-hidden="true" />
                  <span>{overviewNavigation.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {tools.map((tool) => (
                <SidebarMenuItem key={tool.id}>
                  <SidebarMenuButton
                    isActive={isNavigationActive(pathname, tool.href)}
                    render={<Link href={tool.href} />}
                    aria-current={
                      isNavigationActive(pathname, tool.href)
                        ? "page"
                        : undefined
                    }
                    onClick={() => setOpenMobile(false)}
                  >
                    <tool.icon aria-hidden="true" />
                    <span>{tool.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <AdminNavigation pathname={pathname} />
      </SidebarContent>
      <SidebarFooter className="p-3">
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppSidebar() {
  return <SidebarView pathname={usePathname()} />;
}

export function AppSidebarFallback() {
  return <SidebarView pathname="" />;
}
