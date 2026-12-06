"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Tierlist } from "@/lib/tierlists/repository";
import type { TierlistAccess } from "@/lib/tierlists/access";

export function useTierlistCollaboration(initial: Tierlist, userId?: string) {
  const [snapshot, setSnapshot] = useState<{
    tierlist: Tierlist;
    access: TierlistAccess;
    viewer?: string;
  }>();
  const [error, setError] = useState<string>();
  const controller = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch(
        `/api/tierlists/${initial.id}/collaboration`,
        { cache: "no-store", signal: request.signal },
      );
      if (!response.ok)
        throw new Error(
          response.status === 404
            ? "Tierlist no longer exists."
            : "Unable to refresh access. Try again.",
        );
      const data = await response.json();
      if (!request.signal.aborted) {
        setSnapshot({ ...data, viewer: userId });
        setError(undefined);
      }
    } catch (error) {
      if (!request.signal.aborted)
        setError(error instanceof Error ? error.message : "Unable to refresh.");
    }
  }, [initial.id, userId]);
  useEffect(() => {
    const initialRequest = window.setTimeout(() => {
      void refresh();
    }, 0);
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 5000);
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(initialRequest);
      clearInterval(timer);
      controller.current?.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);
  const matching =
    snapshot?.tierlist.id === initial.id && snapshot.viewer === userId
      ? snapshot
      : undefined;
  return {
    tierlist:
      matching && matching.tierlist.version >= initial.version
        ? matching.tierlist
        : initial,
    access: matching?.access,
    error,
    refresh,
  };
}
