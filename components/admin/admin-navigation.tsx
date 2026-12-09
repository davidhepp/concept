"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { isActiveAdmin } from "@/lib/admin/policy";
import { adminNavigations, isNavigationActive } from "@/lib/tools";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";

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
    <Collapsible defaultOpen={false} className="group/admin">
      <SidebarGroup>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton className="text-xs text-muted-foreground" />
          }
        >
          <span>Administration</span>
          <ChevronRight
            aria-hidden="true"
            className="ml-auto transition-transform group-data-[open]/admin:rotate-90"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminNavigations.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={isNavigationActive(pathname, item.href)}
                    render={<Link href={item.href} />}
                    aria-current={
                      isNavigationActive(pathname, item.href)
                        ? "page"
                        : undefined
                    }
                    onClick={() => setOpenMobile(false)}
                  >
                    <item.icon aria-hidden="true" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}
