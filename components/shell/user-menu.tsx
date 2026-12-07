"use client";

import Link from "next/link";
import { LogIn, LogOut, MoreVertical } from "lucide-react";
import { useLogin } from "@/hooks/use-login";
import { useDiscordAccount } from "@/hooks/use-discord-account";
import { isApprovedUser } from "@/lib/membership/policy";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

function AccountIdentity({
  name,
  image,
  discordId,
}: {
  name: string;
  image?: string | null;
  discordId: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <Avatar className="size-8 shrink-0 rounded-lg">
        <AvatarImage src={image ?? undefined} alt="" />
        <AvatarFallback className="rounded-lg">
          {name.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 flex-1 gap-0.5 text-left leading-tight">
        <span className="truncate text-[13px] font-medium">{name}</span>
        <span
          className="truncate text-[11px] text-muted-foreground"
          title={discordId}
        >
          {discordId}
        </span>
      </div>
    </div>
  );
}

export function UserMenu() {
  const { session, isPending, sessionError, signOut, busy, error } = useLogin();
  const { discordId, loading } = useDiscordAccount(session?.user.id);
  const { isMobile, setOpenMobile } = useSidebar();
  if (isPending)
    return (
      <Skeleton
        role="status"
        aria-label="Loading account"
        className="h-12 w-full rounded-lg"
      />
    );
  if (!session)
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            render={<Link href="/login" />}
            size="lg"
            onClick={() => setOpenMobile(false)}
          >
            <LogIn aria-hidden="true" />
            <span>{sessionError ? "Retry sign in" : "Sign in"}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  const idLabel = loading
    ? "Loading Discord ID…"
    : (discordId ?? "Discord ID unavailable");
  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={busy}
              render={
                <SidebarMenuButton
                  size="lg"
                  className="h-12 gap-2 rounded-lg bg-transparent px-2"
                  aria-label="Account menu"
                />
              }
            >
              <AccountIdentity
                name={session.user.name}
                image={session.user.image}
                discordId={idLabel}
              />
              <MoreVertical
                aria-hidden="true"
                className="ml-auto size-4 shrink-0"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={isMobile ? "top" : "right"}
              align="end"
              sideOffset={8}
              className="w-64 rounded-xl"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="p-2 font-normal">
                  <AccountIdentity
                    name={session.user.name}
                    image={session.user.image}
                    discordId={idLabel}
                  />
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              {!isApprovedUser(session.user) && <p className="px-2 pb-2 text-xs text-muted-foreground">Guest · awaiting approval</p>}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={busy}
                onClick={() => {
                  void signOut();
                }}
              >
                <LogOut aria-hidden="true" />
                {busy ? "Logging out…" : "Log out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      {error && (
        <p role="alert" className="px-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
