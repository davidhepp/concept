import { Suspense } from "react";
import { connection } from "next/server";
import { TierlistGrid } from "@/components/tierlists/tierlist-grid";
import { CreateTierlistLink } from "@/components/tierlists/create-tierlist-link";
import { Skeleton } from "@/components/ui/skeleton";

async function RecentTierlists() {
  await connection();
  return <TierlistGrid />;
}

export default function TierlistsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Tierlists</h2>
          <p className="mt-1 text-xs text-muted-foreground">Recently updated</p>
        </div>
        <CreateTierlistLink />
      </div>
      <Suspense fallback={<Skeleton className="h-52 w-full" />}>
        <RecentTierlists />
      </Suspense>
    </div>
  );
}
