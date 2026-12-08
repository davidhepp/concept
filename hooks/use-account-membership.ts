"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Membership = { discordId: string | null; badges: string[]; role: string | null };

export function useAccountMembership(userId?: string, currentRole?: string | null) {
  const { refetch } = authClient.useSession();
  const [snapshot, setSnapshot] = useState<{ userId: string; membership: Membership }>();
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function refresh() {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/account/membership", { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const membership: Membership = await response.json();
        if (controller.signal.aborted) return;
        setSnapshot({ userId: userId!, membership });
        if (membership.role !== currentRole) await refetch();
      } catch { /* Leave account controls available during transient failures. */ }
    }
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 60_000);
    window.addEventListener("focus", refresh);
    return () => { controller.abort(); clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [userId, currentRole, refetch]);
  const current = snapshot && snapshot.userId === userId ? snapshot.membership : undefined;
  return { discordId: current?.discordId, badges: current?.badges ?? [], loading: Boolean(userId && !current) };
}
