import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getTierlist } from "@/lib/tierlists/repository";
import { TierlistWorkspace } from "@/components/tierlists/tierlist-workspace";
import { Skeleton } from "@/components/ui/skeleton";

async function TierlistContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const tierlist = await getTierlist(id);
  if (!tierlist) notFound();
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
        href="/dashboard"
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
