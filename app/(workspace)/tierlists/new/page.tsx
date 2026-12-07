import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getApprovedSession } from "@/lib/membership/session";
import { CreateTierlistForm } from "@/components/tierlists/create-tierlist-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Create tierlist",
  description: "Create a tierlist with custom tiers and images.",
};

async function NewTierlist() {
  const session = await getApprovedSession(await headers());
  if (!session) redirect("/login");
  return <CreateTierlistForm />;
}

export default function NewTierlistPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <h2 className="text-xl font-semibold">New tierlist</h2>
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <NewTierlist />
      </Suspense>
    </div>
  );
}
