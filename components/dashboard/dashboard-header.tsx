import { UserMenu } from "./user-menu";

export function DashboardHeader() {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-white/8 px-6 sm:px-8">
      <h1 className="text-sm font-medium text-zinc-200">Tierlists</h1>
      <UserMenu />
    </header>
  );
}
