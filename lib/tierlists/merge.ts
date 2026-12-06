import { boardSchema, type TierlistInput } from "./board";

type Snapshot = Pick<TierlistInput, "title" | "description" | "board">;
const equal = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Merge independent edits. Conflicting edits never silently overwrite one another. */
export function mergeTierlist(
  base: Snapshot,
  local: Snapshot,
  remote: Snapshot,
): Snapshot | null {
  let conflict = false;
  function value<T>(before: T, ours: T, theirs: T): T {
    if (equal(ours, before)) return theirs;
    if (equal(theirs, before) || equal(ours, theirs)) return ours;
    conflict = true;
    return theirs;
  }
  function entities<T extends { id: string }>(
    before: T[],
    ours: T[],
    theirs: T[],
  ): T[] {
    const b = new Map(before.map((entry) => [entry.id, entry]));
    const l = new Map(ours.map((entry) => [entry.id, entry]));
    const r = new Map(theirs.map((entry) => [entry.id, entry]));
    const output: T[] = [];
    for (const id of new Set([...b.keys(), ...l.keys(), ...r.keys()])) {
      const old = b.get(id),
        left = l.get(id),
        right = r.get(id);
      if (!old || !left || !right) {
        const merged = value(old, left, right);
        if (merged) output.push(merged);
      } else {
        const merged = { ...old };
        for (const key of Object.keys(old) as (keyof T)[])
          merged[key] = value(old[key], left[key], right[key]);
        output.push(merged);
      }
    }
    return output;
  }
  function order(
    ids: string[],
    before: string[],
    ours: string[],
    theirs: string[],
  ): string[] {
    const surviving = new Set(ids);
    const common = new Set(
      before.filter(
        (id) => surviving.has(id) && ours.includes(id) && theirs.includes(id),
      ),
    );
    const project = (sequence: string[]) =>
      sequence.filter((id) => common.has(id));
    const result = [...value(project(before), project(ours), project(theirs))];
    for (const source of [theirs, ours, ids]) {
      for (let index = 0; index < source.length; index++) {
        const id = source[index];
        if (!surviving.has(id) || result.includes(id)) continue;
        const previous = source
          .slice(0, index)
          .reverse()
          .find((entry) => result.includes(entry));
        const next = source
          .slice(index + 1)
          .find((entry) => result.includes(entry));
        result.splice(
          previous
            ? result.indexOf(previous) + 1
            : next
              ? result.indexOf(next)
              : result.length,
          0,
          id,
        );
      }
    }
    return result;
  }
  const rows = entities(base.board.rows, local.board.rows, remote.board.rows);
  const rowOrder = order(
    rows.map((row) => row.id),
    base.board.rows.map((row) => row.id),
    local.board.rows.map((row) => row.id),
    remote.board.rows.map((row) => row.id),
  );
  const items = entities(
    base.board.items,
    local.board.items,
    remote.board.items,
  );
  const itemOrder = [...rowOrder, null].flatMap((rowId) => {
    const inRow = (input: Snapshot) =>
      input.board.items
        .filter((item) => item.rowId === rowId)
        .map((item) => item.id);
    return order(
      items.filter((item) => item.rowId === rowId).map((item) => item.id),
      inRow(base),
      inRow(local),
      inRow(remote),
    );
  });
  const merged: Snapshot = {
    title: value(base.title, local.title, remote.title),
    description: value(base.description, local.description, remote.description),
    board: {
      rows: rowOrder.map((id) => rows.find((row) => row.id === id)!),
      items: itemOrder.map((id) => items.find((item) => item.id === id)!),
    },
  };
  // Includes edits that introduce an item into a concurrently deleted tier.
  if (
    conflict ||
    itemOrder.length !== items.length ||
    !boardSchema.safeParse(merged.board).success
  )
    return null;
  return merged;
}
