import { db } from "@/lib/db";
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
  await db.query(
    `insert into tierlist (id, author_id, title, board) values ($1, $2, $3, $4)`,
    [id, authorId, title, JSON.stringify(defaultBoard())],
  );
  return id;
}
export async function saveTierlist(
  id: string,
  authorId: string,
  input: TierlistInput,
): Promise<number | null> {
  // Ownership and version are checked atomically, including for direct action calls.
  const imageIds = [...new Set(input.board.items.map((item) => item.imageId))];
  const { rows } = await db.query<{ version: number }>(
    `
    update tierlist set title = $3, description = $4, board = $5, version = version + 1, updated_at = clock_timestamp()
    where id = $1 and author_id = $2 and version = $6
      and not exists (
        select 1 from unnest($7::uuid[]) as requested(id)
        where not exists (select 1 from tierlist_image i where i.id = requested.id and i.tierlist_id = $1)
      ) returning version`,
    [
      id,
      authorId,
      input.title,
      input.description,
      JSON.stringify(input.board),
      input.version,
      imageIds,
    ],
  );
  return rows[0]?.version ?? null;
}

export async function deleteTierlist(id: string, authorId: string): Promise<boolean> {
  const result = await db.query(
    `delete from tierlist where id = $1 and author_id = $2 returning id`,
    [id, authorId],
  );
  return result.rowCount === 1;
}
