import { z } from "zod";

export const MAX_ITEMS = 100;
export const MAX_ROWS = 15;
export const rowSchema = z.object({
  id: z.uuid(),
  label: z.string().trim().min(1).max(30),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
});
export const itemSchema = z.object({
  id: z.uuid(),
  imageId: z.uuid(),
  label: z.string().trim().min(1).max(100),
  rowId: z.uuid().nullable(),
});
export const boardSchema = z
  .object({
    rows: z.array(rowSchema).min(1).max(MAX_ROWS),
    items: z.array(itemSchema).max(MAX_ITEMS),
  })
  .superRefine((board, ctx) => {
    const rowIds = new Set(board.rows.map((row) => row.id));
    if (
      rowIds.size !== board.rows.length ||
      new Set(board.items.map((item) => item.id)).size !== board.items.length
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Row and item IDs must be unique.",
      });
    }
    if (
      board.items.some((item) => item.rowId !== null && !rowIds.has(item.rowId))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "An item references a missing row.",
      });
    }
  });
export const tierlistInputSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(100),
  description: z.string().trim().max(1000),
  board: boardSchema,
  version: z.number().int().nonnegative(),
});
export type TierRow = z.infer<typeof rowSchema>;
export type TierItem = z.infer<typeof itemSchema>;
export type Board = z.infer<typeof boardSchema>;
export type TierlistInput = z.infer<typeof tierlistInputSchema>;

export function defaultBoard(): Board {
  return {
    rows: [
      ["S", "#f87171"],
      ["A", "#fb923c"],
      ["B", "#facc15"],
      ["C", "#a3e635"],
      ["D", "#60a5fa"],
    ].map(([label, color]) => ({ id: crypto.randomUUID(), label, color })),
    items: [],
  };
}

export function removeRow(board: Board, rowId: string): Board {
  if (board.rows.length === 1) return board;
  return {
    rows: board.rows.filter((row) => row.id !== rowId),
    items: board.items.map((item) =>
      item.rowId === rowId ? { ...item, rowId: null } : item,
    ),
  };
}

// Items keep a single ordering; each row displays its filtered subsequence.
export function moveItem(
  board: Board,
  itemId: string,
  rowId: string | null,
  overId?: string,
): Board {
  if (rowId !== null && !board.rows.some((row) => row.id === rowId))
    return board;
  const item = board.items.find((entry) => entry.id === itemId);
  if (!item || itemId === overId) return board;
  const from = board.items.indexOf(item);
  const items = board.items.filter((entry) => entry.id !== itemId);
  const target = overId
    ? items.findIndex((entry) => entry.id === overId && entry.rowId === rowId)
    : -1;
  const sameRow = item.rowId === rowId;
  const insertion =
    target < 0 ? items.length : target + (sameRow && from <= target ? 1 : 0);
  items.splice(insertion, 0, { ...item, rowId });
  return { ...board, items };
}
