"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const result = await authClient.signIn.social({
        provider: "discord",
        callbackURL: "/",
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

  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-12">
      <section className="w-full max-w-xs text-center" aria-labelledby="login-title">
        <p className="mb-8 text-sm text-zinc-500">Tierlistmaker</p>
        <h1 id="login-title" className="text-2xl font-semibold tracking-tight">
          {session ? "You’re signed in" : "Log in"}
        </h1>
        {isPending ? (
          <p role="status" className="mt-6 text-sm text-zinc-500">Loading…</p>
        ) : session ? (
          <>
            <p className="mt-3 break-words text-sm text-zinc-500">{session.user.name}</p>
            <p className="mt-2 text-sm text-zinc-500">
              {session.user.role?.split(",").includes("admin") ? "Admin" : "User"}
            </p>
            <button className="login-button" disabled={busy} onClick={signOut}>
              {busy ? "Signing out…" : "Log out"}
            </button>
          </>
        ) : (
          <button className="login-button" disabled={busy} onClick={signIn}>
            {busy ? "Connecting…" : "Continue with Discord"}
          </button>
        )}
        {(error || sessionError) && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error ?? "Unable to load your session. Please try again."}
          </p>
        )}
      </section>
    </main>
  );
}
