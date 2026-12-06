import Link from "next/link";
import { Brand } from "@/components/brand/brand";

export function Sidebar() {
  return (
    <aside className="border-b border-white/8 bg-[#101012] p-4 md:min-h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0 md:p-5">
      <Link href="/dashboard" aria-label="Tierlistmaker dashboard" className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
        <Brand />
      </Link>
      <nav aria-label="Main navigation" className="mt-5 md:mt-10">
        <Link href="/dashboard" aria-current="page" className="flex items-center gap-3 rounded-lg bg-white/[0.06] px-3 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 9h18M3 14h18M9 4v16" />
          </svg>
          Tierlists
        </Link>
      </nav>
    </aside>
  );
}
