import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getVoiceOverview } from "@/lib/voice/repository";
import { VoiceOverview } from "@/components/overview/voice-overview";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Overview",
  description: "Community voice activity and member rankings.",
  robots: { index: false, follow: false },
};

async function Activity() {
  const session = await auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true, disableRefresh: true } });
  if (!session || session.user.banned) return (
    <div className="rounded-lg border border-dashed p-8 text-center">
      <p className="mb-4 text-sm text-muted-foreground">Sign in to see community voice activity.</p>
      <Button nativeButton={false} render={<Link href="/login" />}>Sign in</Button>
    </div>
  );
  return <VoiceOverview overview={await getVoiceOverview(session.user.id)} />;
}

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div><h2 className="text-xl font-semibold">Voice activity</h2><p className="mt-1 text-sm text-muted-foreground">Community activity over the last 30 days.</p></div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}><Activity /></Suspense>
    </div>
  );
}
