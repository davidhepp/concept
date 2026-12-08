import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { AdminAccessError } from "@/lib/admin/policy";
import { getAdminPlatformSettings } from "@/lib/platform/service";
import { PlatformSettings } from "@/components/admin/platform-settings";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Platform settings" };

async function SettingsContent() {
  let settings;
  try {
    settings = await getAdminPlatformSettings(await headers());
  } catch (error) {
    if (error instanceof AdminAccessError) {
      if (error.status === 401) redirect("/login");
      if (error.status === 403) notFound();
    }
    throw error;
  }
  return <PlatformSettings initial={settings} />;
}
export default function PlatformSettingsPage() {
  return <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-4xl" />}><SettingsContent /></Suspense>;
}
