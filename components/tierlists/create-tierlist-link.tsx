"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function CreateTierlistLink() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <Button
      nativeButton={false}
      render={<Link href={session ? "/dashboard/new" : "/login"} />}
      disabled={isPending}
      size="lg"
    >
      <Plus aria-hidden="true" />
      Create tierlist
    </Button>
  );
}
