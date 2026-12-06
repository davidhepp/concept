import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, next) {
    if (
      context.parentURL?.endsWith(".ts") &&
      specifier.startsWith(".") &&
      !specifier.endsWith(".ts")
    )
      return next(new URL(`${specifier}.ts`, context.parentURL).href, context);
    return next(specifier, context);
  },
});
const { mergeTierlist } = await import("../lib/tierlists/merge.ts");
const { defaultBoard } = await import("../lib/tierlists/board.ts");
function fixture() {
  const board = defaultBoard();
  board.items = Array.from({ length: 3 }, (_, i) => ({
    id: crypto.randomUUID(),
    imageId: crypto.randomUUID(),
    label: `Image ${i}`,
    rowId: board.rows[0].id,
  }));
  return { title: "Games", description: "", board };
}
const copy = (value) => structuredClone(value);

test("merges separate metadata and tier changes", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.title = "New title";
  remote.board.rows[0].label = "Top";
  const result = mergeTierlist(base, local, remote);
  assert.equal(result.title, "New title");
  assert.equal(result.board.rows[0].label, "Top");
});
test("merges separate image moves and changes to different fields of the same image", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.board.items[0].label = "Updated label";
  remote.board.items[0].rowId = base.board.rows[1].id;
  local.board.items[1].rowId = base.board.rows[2].id;
  const result = mergeTierlist(base, local, remote);
  const moved = result.board.items.find(
    (item) => item.id === base.board.items[0].id,
  );
  assert.equal(moved.label, "Updated label");
  assert.equal(moved.rowId, base.board.rows[1].id);
  assert.equal(
    result.board.items.find((item) => item.id === base.board.items[1].id).rowId,
    base.board.rows[2].id,
  );
});
test("preserves simultaneous new images and new tiers", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.board.items.push({
    id: crypto.randomUUID(),
    imageId: crypto.randomUUID(),
    label: "New",
    rowId: null,
  });
  remote.board.rows.push({
    id: crypto.randomUUID(),
    label: "Extra",
    color: "#ffffff",
  });
  const result = mergeTierlist(base, local, remote);
  assert.equal(result.board.items.length, 4);
  assert.equal(result.board.rows.length, 6);
});
test("preserves local reordering alongside remote label changes", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.board.items.reverse();
  remote.board.items[1].label = "Renamed";
  const result = mergeTierlist(base, local, remote);
  assert.deepEqual(
    result.board.items.map((item) => item.id),
    local.board.items.map((item) => item.id),
  );
  assert.equal(result.board.items[1].label, "Renamed");
});
test("rejects conflicting edits to the same field or image rank", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.title = "One";
  remote.title = "Two";
  assert.equal(mergeTierlist(base, local, remote), null);
  local.title = base.title;
  remote.title = base.title;
  local.board.items[0].rowId = base.board.rows[1].id;
  remote.board.items[0].rowId = base.board.rows[2].id;
  assert.equal(mergeTierlist(base, local, remote), null);
});
test("rejects deletion versus editing and incompatible reorderings", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.board.items.shift();
  remote.board.items[0].label = "Changed";
  assert.equal(mergeTierlist(base, local, remote), null);
  const a = copy(base),
    b = copy(base);
  a.board.items.reverse();
  [b.board.items[0], b.board.items[1]] = [b.board.items[1], b.board.items[0]];
  assert.equal(mergeTierlist(base, a, b), null);
});
test("rejects items moved into a concurrently deleted tier", () => {
  const base = fixture(),
    local = copy(base),
    remote = copy(base);
  local.board.rows.splice(1, 1);
  remote.board.items[0].rowId = base.board.rows[1].id;
  assert.equal(mergeTierlist(base, local, remote), null);
});
test("unchanged local drafts take the latest remote edits", () => {
  const base = fixture(),
    remote = copy(base);
  remote.board.items.reverse();
  assert.deepEqual(mergeTierlist(base, base, remote), remote);
});
