import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const logo = new URL("../public/brand/concept-logo.svg", import.meta.url);
await sharp(await readFile(logo))
  .resize(1024, 1024)
  .png()
  .toFile(
    new URL("../public/brand/concept-logo.png", import.meta.url).pathname,
  );
await writeFile(
  new URL("../app/icon.svg", import.meta.url),
  await readFile(logo),
);
console.log("Generated the 1024×1024 PNG and favicon from the Concept SVG.");
