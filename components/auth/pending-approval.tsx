"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { isApprovedUser } from "@/lib/membership/policy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PendingApproval() {
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    if (session && isApprovedUser(session.user)) router.refresh();
  }, [session, router]);
  return (
    <Card>
      <CardHeader><CardTitle>Awaiting approval</CardTitle><CardDescription>An administrator needs to approve your account before you can use member features.</CardDescription></CardHeader>
      <CardContent><Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { await refetch(); router.refresh(); })}>{pending ? "Checking…" : "Check access"}</Button></CardContent>
    </Card>
  );
}
