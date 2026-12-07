import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { LoginCard } from "@/components/auth/login-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Concept with your Discord account.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6 py-12">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/dashboard"
          aria-label="Concept overview"
          className="self-center rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Brand />
        </Link>
        <LoginCard />
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link href="/dashboard" />}
          className="self-center text-muted-foreground"
        >
          <ArrowLeft aria-hidden="true" />
          Back to Concept
        </Button>
      </div>
    </main>
  );
}
