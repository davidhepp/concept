import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { normalizeImage, MAX_IMAGE_BYTES } from "../lib/tierlists/images.ts";

test("normalizes uploads into bounded WebP images while preserving aspect ratio", async () => {
  const png = await sharp({
    create: { width: 800, height: 600, channels: 4, background: "red" },
  })
    .png()
    .toBuffer();
  const output = await normalizeImage(png);
  const metadata = await sharp(output).metadata();
  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 400);
  assert.equal(metadata.height, 300);
});
test("does not enlarge small images", async () => {
  const png = await sharp({
    create: { width: 32, height: 24, channels: 4, background: "blue" },
  })
    .png()
    .toBuffer();
  const metadata = await sharp(await normalizeImage(png)).metadata();
  assert.equal(metadata.width, 32);
  assert.equal(metadata.height, 24);
});
test("rejects empty, corrupt, oversized, and SVG uploads", async () => {
  await assert.rejects(normalizeImage(Buffer.alloc(0)));
  await assert.rejects(normalizeImage(Buffer.from("not an image")));
  await assert.rejects(normalizeImage(Buffer.alloc(MAX_IMAGE_BYTES + 1)));
  await assert.rejects(
    normalizeImage(
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>',
      ),
    ),
  );
});
