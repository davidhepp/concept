import sharp from "sharp";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function normalizeImage(input: Buffer): Promise<Buffer> {
  if (!input.length || input.length > MAX_IMAGE_BYTES)
    throw new Error("Choose an image up to 5 MB.");
  const image = sharp(input, { limitInputPixels: 40_000_000 });
  const metadata = await image.metadata();
  if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) {
    throw new Error("Use a PNG, JPEG, or WebP image.");
  }
  return image
    .rotate()
    .resize(400, 400, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
}
