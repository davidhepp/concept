import { test } from "node:test";
import assert from "node:assert/strict";
import {
  boardSchema,
  defaultBoard,
  moveItem,
  removeRow,
  tierlistInputSchema,
} from "../lib/tierlists/board.ts";

function fixture() {
  const board = defaultBoard();
  for (let i = 0; i < 3; i++)
    board.items.push({
      id: crypto.randomUUID(),
      imageId: crypto.randomUUID(),
      label: `Image ${i}`,
      rowId: board.rows[0].id,
    });
  return board;
}

test("defaults provide distinct tier IDs and a valid empty board", () => {
  const a = defaultBoard();
  const b = defaultBoard();
  assert.equal(boardSchema.safeParse(a).success, true);
  assert.equal(a.rows.length, 5);
  assert.notEqual(a.rows[0].id, b.rows[0].id);
});
test("moves an image into another tier and back to the unranked pool", () => {
  const board = fixture();
  const image = board.items[0];
  const ranked = moveItem(board, image.id, board.rows[1].id);
  assert.equal(
    ranked.items.find((item) => item.id === image.id).rowId,
    board.rows[1].id,
  );
  const unranked = moveItem(ranked, image.id, null);
  assert.equal(unranked.items.find((item) => item.id === image.id).rowId, null);
  assert.equal(board.items[0].rowId, board.rows[0].id);
  assert.equal(unranked.items.length, board.items.length);
});
test("reorders forward and backward within a tier", () => {
  const board = fixture();
  const [a, b, c] = board.items;
  assert.deepEqual(
    moveItem(board, a.id, a.rowId, c.id).items.map((item) => item.id),
    [b.id, c.id, a.id],
  );
  assert.deepEqual(
    moveItem(board, c.id, c.rowId, a.id).items.map((item) => item.id),
    [c.id, a.id, b.id],
  );
});
test("inserts into the requested position across tiers", () => {
  const board = fixture();
  const [a, b, c] = board.items;
  c.rowId = board.rows[1].id;
  const result = moveItem(board, a.id, c.rowId, c.id);
  assert.deepEqual(
    result.items
      .filter((item) => item.rowId === c.rowId)
      .map((item) => item.id),
    [a.id, c.id],
  );
  assert.equal(
    result.items.find((item) => item.id === b.id).rowId,
    board.rows[0].id,
  );
});
test("removing a tier retains its images as unranked and preserves the final tier", () => {
  const board = fixture();
  const result = removeRow(board, board.rows[0].id);
  assert.equal(result.items.length, 3);
  assert.ok(result.items.every((item) => item.rowId === null));
  const single = { ...board, rows: [board.rows[0]] };
  assert.equal(removeRow(single, single.rows[0].id), single);
});
test("rejects duplicate IDs, missing tiers, invalid colors, and too many images", () => {
  const board = fixture();
  assert.equal(
    boardSchema.safeParse({ ...board, rows: [board.rows[0], board.rows[0]] })
      .success,
    false,
  );
  assert.equal(
    boardSchema.safeParse({ ...board, items: [board.items[0], board.items[0]] })
      .success,
    false,
  );
  assert.equal(
    boardSchema.safeParse({
      ...board,
      items: [{ ...board.items[0], rowId: crypto.randomUUID() }],
    }).success,
    false,
  );
  assert.equal(
    boardSchema.safeParse({
      ...board,
      rows: [{ ...board.rows[0], color: "red" }],
    }).success,
    false,
  );
  assert.equal(
    boardSchema.safeParse({
      ...board,
      items: Array.from({ length: 101 }, () => ({
        ...board.items[0],
        id: crypto.randomUUID(),
      })),
    }).success,
    false,
  );
});
test("rejects invalid titles and stale version formats", () => {
  const input = {
    title: "Games",
    description: "",
    board: defaultBoard(),
    version: 0,
  };
  assert.equal(tierlistInputSchema.safeParse(input).success, true);
  assert.equal(
    tierlistInputSchema.safeParse({ ...input, title: " " }).success,
    false,
  );
  assert.equal(
    tierlistInputSchema.safeParse({ ...input, title: "x".repeat(101) }).success,
    false,
  );
  assert.equal(
    tierlistInputSchema.safeParse({ ...input, version: -1 }).success,
    false,
  );
});
test("ignores missing image IDs and missing target tiers", () => {
  const board = fixture();
  assert.equal(moveItem(board, crypto.randomUUID(), null), board);
  assert.equal(moveItem(board, board.items[0].id, crypto.randomUUID()), board);
});
