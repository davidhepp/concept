"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function useLogin() {
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const result = await authClient.signIn.social({
        provider: "discord",
        callbackURL: "/dashboard",
      });
      if (result.error) {
        setError(result.error.message ?? "Unable to sign in. Please try again.");
        setBusy(false);
      }
    } catch {
      setError("Unable to connect. Please try again.");
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setError(result.error.message ?? "Unable to sign out. Please try again.");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return { session, isPending, sessionError, busy, error, signIn, signOut };
}
