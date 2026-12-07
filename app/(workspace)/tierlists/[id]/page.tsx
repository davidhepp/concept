import type { Metadata } from "next";
import { cache, Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getTierlist } from "@/lib/tierlists/repository";
import { TierlistWorkspace } from "@/components/tierlists/tierlist-workspace";
import { Skeleton } from "@/components/ui/skeleton";

const loadTierlist = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) notFound();
  const tierlist = await getTierlist(id);
  if (!tierlist) notFound();
  return tierlist;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const tierlist = await loadTierlist((await params).id);
  return {
    title: tierlist.title,
    description:
      tierlist.description.slice(0, 160) ||
      `View ${tierlist.title}, created by ${tierlist.authorName}.`,
  };
}

async function TierlistContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const tierlist = await loadTierlist(id);
  return <TierlistWorkspace tierlist={tierlist} />;
}

export default function TierlistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href="/tierlists"
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        ← Tierlists
      </Link>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <TierlistContent params={params} />
      </Suspense>
    </div>
  );
}
