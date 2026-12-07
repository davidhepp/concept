import { Suspense, type ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar, AppSidebarFallback } from "./app-sidebar";
import { AppHeader, AppHeaderFallback } from "./app-header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Suspense fallback={<AppSidebarFallback />}>
          <AppSidebar />
        </Suspense>
        <SidebarInset className="min-w-0 bg-[#0c0c0e]">
          <Suspense fallback={<AppHeaderFallback />}>
            <AppHeader />
          </Suspense>
          <div className="min-w-0 flex-1 px-6 py-8 sm:px-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
