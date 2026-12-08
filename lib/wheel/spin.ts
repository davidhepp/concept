export const MAX_WHEEL_ENTRIES = 100;
export const WHEEL_COLORS = [
  "#7c3aed",
  "#2563eb",
  "#0891b2",
  "#0f766e",
  "#4d7c0f",
  "#a16207",
  "#c2410c",
  "#be123c",
];

export function randomWheelIndex(
  count: number,
  next: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0],
) {
  if (!Number.isInteger(count) || count < 1 || count > MAX_WHEEL_ENTRIES)
    throw new RangeError("Invalid wheel size.");
  const range = 2 ** 32;
  const limit = range - (range % count);
  let value;
  do {
    value = next();
  } while (value >= limit);
  return value % count;
}

export function wheelSpinTarget(
  rotation: number,
  count: number,
  winner: number,
  jitter = 0.5,
) {
  const sector = 360 / count;
  // Keep the landing point inside the chosen slice, away from ambiguous boundaries.
  const landing = 360 - (winner + 0.2 + jitter * 0.6) * sector;
  const delta = (((landing - (rotation % 360)) % 360) + 360) % 360;
  return rotation + 6 * 360 + delta;
}

export function customWheelEntries(text: string) {
  return text
    .split(/\r?\n/)
    .map((label) => label.trim())
    .filter(Boolean);
}
