import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { getCurrentSession } from "@/lib/membership/session";
import { isApprovedUser } from "@/lib/membership/policy";
import { PendingApproval } from "@/components/auth/pending-approval";
import { getVoiceOverview } from "@/lib/voice/repository";
import { VoiceOverview } from "@/components/overview/voice-overview";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { parseVoicePeriod } from "@/lib/voice/period";

type SearchParams = Promise<{ period?: string | string[] }>;

export const metadata: Metadata = {
  title: "Overview",
  description: "Community voice activity and member rankings.",
  robots: { index: false, follow: false },
};

async function Activity({ searchParams }: { searchParams: SearchParams }) {
  const session = await getCurrentSession(await headers());
  if (!session)
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="mb-4 text-sm text-muted-foreground">
          Sign in to see community voice activity.
        </p>
        <Button nativeButton={false} render={<Link href="/login" />}>
          Sign in
        </Button>
      </div>
    );
  if (!isApprovedUser(session.user)) return <PendingApproval />;
  const period = parseVoicePeriod((await searchParams).period);
  return <VoiceOverview overview={await getVoiceOverview(session.user.id, period)} />;
}

export default function OverviewPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Activity</h2>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
        <Activity searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
