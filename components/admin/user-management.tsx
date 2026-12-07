"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { isActiveAdmin } from "@/lib/admin/policy";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminUserPage } from "@/lib/admin/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserTable } from "./user-table";
import { UserActionDialog, type UserAction } from "./user-action-dialog";

export function UserManagement({
  data,
  query,
}: {
  data: AdminUserPage;
  query: { q: string; field: "name" | "email" };
}) {
  const router = useRouter();
  const { data: session, isPending: checkingSession } = authClient.useSession();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(query.q);
  const [field, setField] = useState<"name" | "email">(query.field);
  const [selection, setSelection] = useState<UserAction | null>(null);
  const validSession = Boolean(
    session && !session.session.impersonatedBy && isActiveAdmin(session.user),
  );
  useEffect(() => {
    if (checkingSession) return;
    if (!session) router.replace("/login");
    else if (!validSession) router.replace("/dashboard");
    else if (session.user.id !== data.actorId) router.refresh();
  }, [checkingSession, session, validSession, data.actorId, router]);
  if (checkingSession || !validSession || session?.user.id !== data.actorId)
    return <Skeleton className="mx-auto h-80 w-full max-w-6xl" />;
  function navigate(page: number, search = query.q, searchField = query.field) {
    const params = new URLSearchParams({
      page: String(page),
      field: searchField,
    });
    if (search.trim()) params.set("q", search.trim());
    startTransition(() => router.push(`/admin/users?${params}`));
  }
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <div className="mx-auto max-w-6xl space-y-6" aria-busy={pending}>
      <div>
        <h2 className="text-xl font-semibold">User management</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {data.total} registered {data.total === 1 ? "user" : "users"}
        </p>
      </div>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(1, q, field);
        }}
      >
        <div className="grid min-w-0 flex-1 basis-52 gap-2">
          <Label htmlFor="user-search">Search users</Label>
          <Input
            id="user-search"
            value={q}
            maxLength={100}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search"
            className="h-9"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="search-field">Search by</Label>
          <Select
            items={[
              { value: "name", label: "Name" },
              { value: "email", label: "Email" },
            ]}
            value={field}
            onValueChange={(value) => {
              if (value) setField(value);
            }}
          >
            <SelectTrigger
              id="search-field"
              className="w-28 data-[size=default]:h-9"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="email">Email</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={pending} className="h-9">
          Search
        </Button>
      </form>
      <UserTable
        users={data.users}
        actorId={data.actorId}
        onAction={setSelection}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Page {data.page} of {pages}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={pending || data.page <= 1}
            onClick={() => navigate(data.page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={pending || data.page >= pages}
            onClick={() => navigate(data.page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {selection && (
        <UserActionDialog
          key={`${selection.action}:${selection.user.id}`}
          selection={selection}
          onClose={() => setSelection(null)}
        />
      )}
    </div>
  );
}
