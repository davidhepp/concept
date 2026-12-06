import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export const metadata: Metadata = {
  title: "Tierlists | Tierlistmaker",
  description: "Tierlists on Tierlistmaker.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh max-w-full flex-col bg-[#0c0c0e] md:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />
        <main className="min-w-0 flex-1 px-6 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
