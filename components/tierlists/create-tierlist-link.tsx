"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { isApprovedUser } from "@/lib/membership/policy";

export function CreateTierlistLink() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <Button
      nativeButton={false}
      render={<Link href={session && isApprovedUser(session.user) ? "/tierlists/new" : "/login"} />}
      disabled={isPending}
      size="lg"
    >
      <Plus aria-hidden="true" />
      Create tierlist
    </Button>
  );
}
