import type { Metadata } from "next";
import { Brand } from "@/components/brand/brand";
import { LoginCard } from "@/components/auth/login-card";

export const metadata: Metadata = {
  title: "Log in | Tierlistmaker",
  description: "Sign in to Tierlistmaker with Discord.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#0c0c0e]">
      <header className="px-6 py-6 sm:px-8">
        <Brand />
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-24 pt-12">
        <LoginCard />
      </main>
    </div>
  );
}
