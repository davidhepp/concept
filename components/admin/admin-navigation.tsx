"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { isActiveAdmin } from "@/lib/admin/policy";
import { adminNavigation, isNavigationActive } from "@/lib/tools";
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
  const active = isNavigationActive(pathname, "/admin");
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Administration</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={active}
              render={<Link href={adminNavigation.href} />}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpenMobile(false)}
            >
              <adminNavigation.icon aria-hidden="true" />
              <span>{adminNavigation.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
