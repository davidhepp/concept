"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useLogin } from "@/hooks/use-login";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DiscordButton } from "./discord-button";
import { isApprovedUser } from "@/lib/membership/policy";

export function LoginCard() {
  const { session, isPending, sessionError, busy, error, signIn, signOut } =
    useLogin();

  return (
    <Card
      aria-labelledby="login-title"
      aria-busy={isPending || busy}
      className="w-full rounded-xl shadow-sm [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(8)]"
    >
      <CardHeader className="gap-2 text-center">
        <CardTitle>
          <h1 id="login-title" className="text-xl font-semibold tracking-tight">
            {session ? isApprovedUser(session.user) ? "Signed in" : "Awaiting approval" : "Sign in to Concept"}
          </h1>
        </CardTitle>
        <CardDescription className="text-sm">
          {session
            ? isApprovedUser(session.user) ? session.user.name : "An administrator needs to approve your account."
            : "Continue with Discord. New accounts require admin approval."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div
            role="status"
            className="flex h-11 items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
            Loading…
          </div>
        ) : session ? (
          <div className="flex flex-col gap-3">
            <Button
              nativeButton={false}
              render={<Link href="/dashboard" />}
              className="h-11 w-full text-sm"
            >
              Open Concept
            </Button>
            <Button
              variant="outline"
              className="h-11 w-full text-sm"
              disabled={busy}
              onClick={signOut}
            >
              {busy ? "Logging out…" : "Log out"}
            </Button>
          </div>
        ) : (
          <DiscordButton disabled={busy} onClick={signIn}>
            {busy ? "Connecting…" : "Continue with Discord"}
          </DiscordButton>
        )}
        {(error || sessionError) && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {error ?? "Unable to load your session. Please try again."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
