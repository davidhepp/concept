import type { ReactNode } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { site } from "@/lib/site";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 py-8">
        <Link href="/dashboard" aria-label="Concept overview">
          <Brand />
        </Link>
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link href="/dashboard" />}
        >
          Back to Concept
        </Button>
      </header>
      <Separator />
      <main className="py-10 sm:py-14">{children}</main>
      <Separator />
      <footer className="flex flex-wrap gap-x-6 gap-y-3 py-8 text-xs text-muted-foreground">
        <Link href="/privacy" className="hover:text-foreground">
          Privacy Policy
        </Link>
        <Link href="/terms" className="hover:text-foreground">
          Terms of Service
        </Link>
        <a
          href={`mailto:${site.contactEmail}`}
          className="hover:text-foreground"
        >
          Contact
        </a>
      </footer>
    </div>
  );
}
