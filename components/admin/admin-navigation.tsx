"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { isActiveAdmin } from "@/lib/admin/policy";
import { adminNavigations, isNavigationActive } from "@/lib/tools";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";

export function AdminNavigation({ pathname }: { pathname: string }) {
  const { data: session } = authClient.useSession();
  const { setOpenMobile } = useSidebar();
  // Presentation only; protected data and actions independently authorize on the server.
  if (
    !session ||
    session.session.impersonatedBy ||
    !isActiveAdmin(session.user)
  )
    return null;
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Administration</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {adminNavigations.map((item) => <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={isNavigationActive(pathname,item.href)}
              render={<Link href={item.href} />}
              aria-current={isNavigationActive(pathname,item.href) ? "page" : undefined}
              onClick={() => setOpenMobile(false)}
            >
              <item.icon aria-hidden="true" />
              <span>{item.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>)}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
