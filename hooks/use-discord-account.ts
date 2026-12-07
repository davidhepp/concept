"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

export function useDiscordAccount(userId?: string) {
  const [account, setAccount] = useState<{
    userId: string;
    discordId: string | null;
  }>();
  useEffect(() => {
    if (!userId) return;
    let active = true;
    // Better Auth's authenticated account endpoint returns provider IDs, not OAuth tokens.
    void authClient
      .listAccounts()
      .then((result) => {
        if (active)
          setAccount({
            userId,
            discordId:
              result.data?.find((entry) => entry.providerId === "discord")
                ?.accountId ?? null,
          });
      })
      .catch(() => {
        if (active) setAccount({ userId, discordId: null });
      });
    return () => {
      active = false;
    };
  }, [userId]);
  const current = account?.userId === userId ? account : undefined;
  return {
    discordId: current?.discordId,
    loading: Boolean(userId && !current),
  };
}
