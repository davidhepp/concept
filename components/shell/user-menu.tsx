"use client";

import Image from "next/image";
import Link from "next/link";
import { useLogin } from "@/hooks/use-login";

export function UserMenu() {
  const { session, isPending, sessionError, signOut, busy, error } = useLogin();

  if (isPending) {
    return (
      <span role="status" className="size-9 rounded-full bg-white/5">
        <span className="sr-only">Loading account…</span>
      </span>
    );
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
      >
        {sessionError ? "Retry sign in" : "Sign in"}
      </Link>
    );
  }

  return (
    <details className="group relative">
      <summary
        aria-label="Account menu"
        className="flex size-9 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border border-white/10 bg-violet-400/15 text-sm font-medium text-violet-200 outline-offset-4 marker:content-none focus-visible:outline-2 focus-visible:outline-violet-400 [&::-webkit-details-marker]:hidden"
      >
        {session.user.image ? (
          <Image
            src={session.user.image}
            alt={session.user.name}
            width={36}
            height={36}
            unoptimized
            className="size-full object-cover"
          />
        ) : (
          <span>{session.user.name.slice(0, 1).toUpperCase()}</span>
        )}
      </summary>
      <div className="absolute top-12 right-0 z-20 w-60 rounded-xl border border-white/10 bg-[#18181b] p-2 shadow-xl">
        <p className="break-words px-3 py-2 text-sm font-medium text-zinc-200">
          {session.user.name}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={signOut}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-400 hover:bg-white/5 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-violet-400 disabled:opacity-50"
        >
          {busy ? "Signing out…" : "Sign out"}
        </button>
        {error && (
          <p role="alert" className="px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}
