import "server-only";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { requireAdmin } from "./authorization";
import {
  AdminAccessError,
  adminMutationSchema,
  adminQuerySchema,
} from "./policy";
import type { AdminUserPage } from "./types";

export async function listAdminUsers(
  requestHeaders: Headers,
  query: unknown,
): Promise<AdminUserPage> {
  const actor = await requireAdmin(requestHeaders);
  const parsed = adminQuerySchema.safeParse(query);
  if (!parsed.success)
    throw new AdminAccessError(400, "Invalid search or page.");
  const { q, field, page } = parsed.data;
  const pageSize = 20;
  const result = await auth.api.listUsers({
    headers: requestHeaders,
    query: {
      limit: pageSize,
      offset: (page - 1) * pageSize,
      sortBy: "createdAt",
      sortDirection: "desc",
      ...(q
        ? {
            searchValue: q,
            searchField: field,
            searchOperator: "contains" as const,
          }
        : {}),
    },
  });
  return {
    actorId: actor.id,
    total: result.total,
    page,
    pageSize,
    // Explicit DTO: no sessions, account credentials, or provider tokens reach the client.
    users: result.users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ?? "guest",
      banned: Boolean(
        user.banned &&
        (!user.banExpires || new Date(user.banExpires).getTime() > Date.now()),
      ),
      banReason: user.banReason ?? null,
      createdAt: new Date(user.createdAt).toISOString(),
    })),
  };
}

export async function mutateAdminUser(
  requestHeaders: Headers,
  input: unknown,
): Promise<void> {
  await requireAdmin(requestHeaders);
  const parsed = adminMutationSchema.safeParse(input);
  if (!parsed.success)
    throw new AdminAccessError(400, "Invalid user management request.");
  const mutation = parsed.data;
  const lock = await db.connect();
  let acquired = false;
  try {
    // Serialize dashboard mutations without blocking the connection pool on a held lock.
    const result = await lock.query<{ locked: boolean }>(
      "select pg_try_advisory_lock(816320402) as locked",
    );
    acquired = result.rows[0].locked;
    if (!acquired)
      throw new AdminAccessError(
        400,
        "Another administrator is updating users. Try again.",
      );
    const actor = await requireAdmin(requestHeaders);
    if (actor.id === mutation.userId)
      throw new AdminAccessError(
        400,
        "Use another administrator to manage your own account.",
      );
    switch (mutation.action) {
      case "role":
        await auth.api.setRole({
          headers: requestHeaders,
          body: { userId: mutation.userId, role: mutation.role },
        });
        break;
      case "ban":
        await auth.api.banUser({
          headers: requestHeaders,
          body: { userId: mutation.userId, banReason: mutation.reason },
        });
        break;
      case "unban":
        await auth.api.unbanUser({
          headers: requestHeaders,
          body: { userId: mutation.userId },
        });
        break;
      case "revoke":
        await auth.api.revokeUserSessions({
          headers: requestHeaders,
          body: { userId: mutation.userId },
        });
        break;
      case "delete":
        await auth.api.removeUser({
          headers: requestHeaders,
          body: { userId: mutation.userId },
        });
        break;
    }
  } finally {
    try {
      if (acquired) await lock.query("select pg_advisory_unlock(816320402)");
    } finally {
      lock.release();
    }
  }
}
