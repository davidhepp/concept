"use client";

import { usePathname } from "next/navigation";
import { getWorkspaceTitle } from "@/lib/tools";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

function HeaderView({ title }: { title: string }) {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-border px-6 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger />
        <Separator
          orientation="vertical"
          className="data-vertical:h-4 data-vertical:self-center"
        />
        <h1 className="truncate text-sm font-medium">{title}</h1>
      </div>
    </header>
  );
}

export function AppHeader() {
  return <HeaderView title={getWorkspaceTitle(usePathname())} />;
}

export function AppHeaderFallback() {
  return <HeaderView title="Concept" />;
}
