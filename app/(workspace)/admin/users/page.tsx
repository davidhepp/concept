import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { listAdminUsers } from "@/lib/admin/service";
import { AdminAccessError } from "@/lib/admin/policy";
import { UserManagement } from "@/components/admin/user-management";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "User management",
  description: "Concept user administration.",
};
type Search = Promise<Record<string, string | string[] | undefined>>;

async function AdminContent({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  let data;
  try {
    data = await listAdminUsers(await headers(), {
      q: params.q,
      field: params.field,
      page: params.page,
    });
  } catch (error) {
    if (error instanceof AdminAccessError) {
      if (error.status === 401) redirect("/login");
      if (error.status === 403) notFound();
    }
    throw error;
  }
  return (
    <UserManagement
      data={data}
      query={{
        q: typeof params.q === "string" ? params.q : "",
        field: params.field === "email" ? "email" : "name",
      }}
    />
  );
}
export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Search;
}) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-80 w-full max-w-6xl" />}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
