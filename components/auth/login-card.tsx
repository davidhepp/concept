"use client";

import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useLogin } from "@/hooks/use-login";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DiscordButton } from "./discord-button";

export function LoginCard() {
  const { session, isPending, sessionError, busy, error, signIn, signOut } =
    useLogin();

  return (
    <Card
      aria-labelledby="login-title"
      aria-busy={isPending || busy}
      className="w-full max-w-[380px] rounded-xl bg-[#141416] shadow-sm [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(8)]"
    >
      <CardHeader className="gap-2">
        <CardTitle>
          <h1 id="login-title" className="text-xl font-semibold tracking-tight">
            {session ? "Account" : "Sign in"}
          </h1>
        </CardTitle>
        <CardDescription className="text-sm">
          {session
            ? session.user.name
            : "Use your Discord account to continue."}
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
            <p className="mb-1 text-xs text-muted-foreground">
              {session.user.role?.split(",").includes("admin")
                ? "Admin"
                : "Member"}
            </p>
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
              {busy ? "Signing out…" : "Sign out"}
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
      <Separator />
      <CardFooter className="justify-center">
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link href="/dashboard" />}
          className="gap-2 text-muted-foreground"
        >
          <ArrowLeft aria-hidden="true" />
          Back to Concept
        </Button>
      </CardFooter>
    </Card>
  );
}
