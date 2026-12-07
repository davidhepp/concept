import { db } from "@/lib/db";
import { getTierlistPermissions } from "./repository";
import { approvedActorCondition } from "@/lib/membership/policy";

export type AccessEntry = {
  userId: string;
  name: string;
  status: "pending" | "approved";
};
export type TierlistAccess = {
  canEdit: boolean;
  canManage: boolean;
  requestStatus: "pending" | "approved" | "denied" | null;
  entries: AccessEntry[];
};

export async function getTierlistAccess(
  id: string,
  userId?: string,
): Promise<TierlistAccess> {
  if (!userId)
    return {
      canEdit: false,
      canManage: false,
      requestStatus: null,
      entries: [],
    };
  const permissions = await getTierlistPermissions(id, userId);
  const entries = permissions.canManage
    ? (
        await db.query<AccessEntry>(
          `
    select a.user_id as "userId", u.name, a.status from tierlist_edit_access a
    join "user" u on u.id = a.user_id where a.tierlist_id = $1 and a.status in ('pending', 'approved')
    order by a.requested_at, a.user_id`,
          [id],
        )
      ).rows
    : [];
  return { ...permissions, entries };
}

export async function requestEditAccess(
  id: string,
  userId: string,
): Promise<boolean> {
  const result = await db.query(
    `insert into tierlist_edit_access (tierlist_id, user_id, status)
    select id, $2, 'pending' from tierlist where id = $1 and author_id <> $2 and ${approvedActorCondition}
    on conflict (tierlist_id, user_id) do update set status = 'pending', requested_at = now()
    where tierlist_edit_access.status = 'denied' returning user_id`,
    [id, userId],
  );
  // Repeated pending/approved requests are idempotent and never revoke access.
  return (
    result.rowCount === 1 ||
    (
      await db.query(
        `select 1 from tierlist_edit_access where tierlist_id = $1 and user_id = $2 and ${approvedActorCondition}`,
        [id, userId],
      )
    ).rowCount === 1
  );
}

export async function reviewEditAccess(
  id: string,
  actorId: string,
  userId: string,
  status: "approved" | "denied",
): Promise<boolean> {
  // Recheck management rights in the same statement that grants/revokes access.
  const result = await db.query(
    `update tierlist_edit_access set status = $4
    where tierlist_id = $1 and user_id = $3 and ${approvedActorCondition} and exists (
      select 1 from tierlist t where t.id = $1 and (t.author_id = $2 or exists (
        select 1 from "user" actor where actor.id = $2 and 'admin' = any(string_to_array(coalesce(actor.role, ''), ','))
      ))
    ) returning user_id`,
    [id, actorId, userId, status],
  );
  return result.rowCount === 1;
}
