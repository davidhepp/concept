import { db } from "@/lib/db";
import { approvedActorCondition } from "@/lib/membership/policy";
import { type Board, type TierlistInput, defaultBoard } from "./board";

export type Tierlist = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  description: string;
  board: Board;
  version: number;
  updatedAt: string;
};
const managementCondition = `(${approvedActorCondition} and (author_id = $2 or exists (
  select 1 from "user" actor where actor.id = $2
    and 'admin' = any(string_to_array(coalesce(actor.role, ''), ','))
)))`;

const editingCondition = `(${approvedActorCondition} and (${managementCondition} or exists (
  select 1 from tierlist_edit_access access
  where access.tierlist_id = tierlist.id and access.user_id = $2 and access.status = 'approved'
)))`;

const columns = `t.id, t.author_id as "authorId", u.name as "authorName", t.title,
  t.description, t.board, t.version, t.updated_at::text as "updatedAt"`;

export async function listTierlists(): Promise<Tierlist[]> {
  const { rows } = await db.query<Tierlist>(
    `select ${columns} from tierlist t join "user" u on u.id = t.author_id order by t.updated_at desc, t.id asc`,
  );
  return rows;
}
export async function getTierlist(id: string): Promise<Tierlist | null> {
  const { rows } = await db.query<Tierlist>(
    `select ${columns} from tierlist t join "user" u on u.id = t.author_id where t.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}
export async function createTierlist(
  authorId: string,
  title: string,
): Promise<string> {
  const id = crypto.randomUUID();
  const result = await db.query(
    `insert into tierlist (id, author_id, title, board) select $1, $2, $3, $4 where ${approvedActorCondition} returning id`,
    [id, authorId, title, JSON.stringify(defaultBoard())],
  );
  if (!result.rowCount) throw new Error("An approved account is required to create tierlists.");
  return id;
}
export async function saveTierlist(
  id: string,
  userId: string,
  input: TierlistInput,
): Promise<number | null> {
  // Author/admin permissions and version are checked atomically.
  const imageIds = [...new Set(input.board.items.map((item) => item.imageId))];
  const { rows } = await db.query<{ version: number }>(
    `
    update tierlist set title = $3, description = $4, board = $5, version = version + 1, updated_at = clock_timestamp()
    where id = $1 and ${editingCondition} and version = $6
      and not exists (
        select 1 from unnest($7::uuid[]) as requested(id)
        where not exists (select 1 from tierlist_image i where i.id = requested.id and i.tierlist_id = $1)
      ) returning version`,
    [
      id,
      userId,
      input.title,
      input.description,
      JSON.stringify(input.board),
      input.version,
      imageIds,
    ],
  );
  return rows[0]?.version ?? null;
}

export async function deleteTierlist(
  id: string,
  userId: string,
): Promise<boolean> {
  const result = await db.query(
    `delete from tierlist where id = $1 and ${managementCondition} returning id`,
    [id, userId],
  );
  return result.rowCount === 1;
}

export async function canManageTierlist(
  id: string,
  userId: string,
): Promise<boolean> {
  const result = await db.query(
    `select id from tierlist where id = $1 and ${managementCondition}`,
    [id, userId],
  );
  return result.rowCount === 1;
}

export async function addTierlistImage(
  id: string,
  userId: string,
  imageId: string,
  data: Buffer,
): Promise<boolean> {
  const result = await db.query(
    `insert into tierlist_image (id, tierlist_id, data)
    select $3, id, $4 from tierlist where id = $1 and ${editingCondition} returning id`,
    [id, userId, imageId, data],
  );
  return result.rowCount === 1;
}

export async function canEditTierlist(
  id: string,
  userId: string,
): Promise<boolean> {
  const result = await db.query(
    `select id from tierlist where id = $1 and ${editingCondition}`,
    [id, userId],
  );
  return result.rowCount === 1;
}

export async function saveCollaborativeTierlist(
  id: string,
  userId: string,
  input: TierlistInput,
  base?: TierlistInput,
): Promise<
  | { tierlist: Tierlist }
  | { error: string; conflict?: boolean; latest?: Tierlist }
> {
  const { mergeTierlist } = await import("./merge");
  for (let attempt = 0; attempt < 3; attempt++) {
    if (!(await canEditTierlist(id, userId)))
      return { error: "You no longer have edit access to this tierlist." };
    const latest = await getTierlist(id);
    if (!latest) return { error: "Tierlist no longer exists." };
    let next = {
      title: input.title,
      description: input.description,
      board: input.board,
    };
    if (latest.version !== input.version) {
      const merged =
        base && base.version === input.version
          ? mergeTierlist(base, input, latest)
          : null;
      if (!merged)
        return {
          error:
            "Another editor changed the same content. Your draft is kept. Discard your edits and load the latest version to continue.",
          conflict: true,
          latest,
        };
      next = merged;
    }
    if (
      (await saveTierlist(id, userId, { ...next, version: latest.version })) !==
      null
    ) {
      const saved = await getTierlist(id);
      if (saved) return { tierlist: saved };
    }
  }
  return {
    error:
      "Unable to save. The tierlist changed again or contains unavailable images. Your draft is kept; try again.",
  };
}

export async function getTierlistPermissions(id: string, userId: string) {
  const { rows } = await db.query<{
    canManage: boolean;
    canEdit: boolean;
    requestStatus: "pending" | "approved" | "denied" | null;
  }>(
    `select ${managementCondition} as "canManage", ${editingCondition} as "canEdit",
    case when ${approvedActorCondition} then (select status from tierlist_edit_access where tierlist_id = tierlist.id and user_id = $2) else null end as "requestStatus"
    from tierlist where id = $1`,
    [id, userId],
  );
  return rows[0] ?? { canManage: false, canEdit: false, requestStatus: null };
}
