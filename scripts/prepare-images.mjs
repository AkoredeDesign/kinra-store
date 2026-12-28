// npm run images:prepare
// Turns the photos in image-source/ (gitignored) into AVIF and WebP files in
// public/, and records them in src/generated/images.json.
//   products/<slug>-<colour>-<view>.jpg  -> 4:5, widths 480, 768, 1024 (cards)
//                                        -> <name>-full: the whole 2:3 photo, widths 640, 960, 1024 (product page)
//   collections/<slug>.jpg               -> 3:2, widths 768, 1280, 1536
//   activities/<activity>.jpg            -> 4:5, widths 480, 768, 1024
//   details/<name>.jpg                   -> 3:2, widths 768, 1280, 1536
//   hero-desktop.jpg, hero-mobile.jpg    -> hero/desktop 3:2 and hero/mobile 2:3, WebP only
// Never upscales. Unchanged photos are skipped by content hash. Names are
// matched in lowercase, and a doubled extension (.jpg.jpg) is fine.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { collections } from "../src/data/collections.ts";
import { productImageKey, products, viewsOf } from "../src/data/products.ts";

// This laptop is short of memory.
sharp.concurrency(1);
sharp.cache(false);

const SOURCE = "image-source";
const MANIFEST = "src/generated/images.json";
// Part of each hash: change it when the settings below change.
const SETTINGS = "1";
// AVIF effort 2: effort 5 took six times as long here for files 12% smaller.
const QUALITY = { avif: { quality: 55, effort: 2 }, webp: { quality: 78, effort: 4 } };
const HERO_QUALITY = { webp: { quality: 80, effort: 6 } };
// headSafe: the crop moves up where it would cut the head.
const KINDS = {
  products: { ratio: 4 / 5, widths: [480, 768, 1024], quality: QUALITY, headSafe: true },
  collections: { ratio: 3 / 2, widths: [768, 1280, 1536], quality: QUALITY },
  activities: { ratio: 4 / 5, widths: [480, 768, 1024], quality: QUALITY, headSafe: true },
  details: { ratio: 3 / 2, widths: [768, 1280, 1536], quality: QUALITY },
  "hero/desktop": { ratio: 3 / 2, widths: [768, 1280, 1536], quality: HERO_QUALITY },
  "hero/mobile": { ratio: 2 / 3, widths: [640, 828, 1024], quality: HERO_QUALITY },
};
const FULL = { ratio: 2 / 3, widths: [640, 960, 1024], quality: QUALITY };
const kindOf = (key) => KINDS[key] ?? KINDS[key.split("/")[0]];
// Room kept above the head when the crop has to move up, as a share of the height.
const HEADROOM = 0.02;

const expected = [
  "hero/desktop",
  "hero/mobile",
  ...["run", "studio", "train"].map((activity) => `activities/${activity}`),
  ...["waistband", "seam", "rib-knit"].map((detail) => `details/${detail}`),
  ...collections.map((c) => `collections/${c.slug}`),
  ...products.flatMap((p) => p.colourways.flatMap(({ colour }) => viewsOf(p, colour).map((view) => productImageKey(p.slug, colour, view)))),
];

if (!existsSync(SOURCE)) {
  console.error(`No ${SOURCE}/ folder: nothing to prepare.`);
  process.exit(1);
}
const isExpected = new Set(expected);
const found = new Map();
const warnings = [];
for (const entry of readdirSync(SOURCE, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = path.join(entry.parentPath, entry.name);
  const name = path.relative(SOURCE, file).split(path.sep).join("/").toLowerCase();
  const stem = name.replace(/(\.(jpe?g|png|webp))+$/, "");
  const key = stem.replace(/^hero-/, "hero/");
  if (stem === name) warnings.push(`${name}: not a .jpg, .jpeg, .png or .webp`);
  else if (!isExpected.has(key)) warnings.push(`${name}: the name does not match an expected image`);
  else if (found.has(key)) warnings.push(`${name}: a second file for ${key}, ignored`);
  else found.set(key, file);
}

/**
 * Where the subject starts, as a share of the height: the first two rows in a
 * small copy with a hard edge. Backdrops are plain, and their soft shadows and
 * vignettes have no hard edges.
 */
async function subjectTop(photo) {
  const [w, h] = [128, 192];
  const pixels = await sharp(photo).resize(w, h, { fit: "fill" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
  const hasEdge = (y) => {
    for (let x = 8; x < w - 8; x += 1) {
      const at = (y * w + x) * 3;
      if (Math.hypot(...[0, 1, 2].map((c) => pixels[at + c] - pixels[at - 6 + c])) > 50) return true;
    }
    return false;
  };
  for (let y = 0; y < h - 1; y += 1) if (hasEdge(y) && hasEdge(y + 1)) return y / h;
  return 1;
}

/** The centred crop; where a head could be cut it moves up, only as far as needed. */
async function cropOf(key, photo, { width, height }, { ratio, headSafe }) {
  const cropWidth = Math.min(width, Math.round(height * ratio));
  const cropHeight = Math.min(height, Math.round(width / ratio));
  let top = Math.round((height - cropHeight) / 2);
  if (top > 0 && headSafe && !key.endsWith("-detail")) {
    top = Math.max(0, Math.min(top, Math.round(((await subjectTop(photo)) - HEADROOM) * height)));
  }
  return { left: Math.round((width - cropWidth) / 2), top, width: cropWidth, height: cropHeight };
}

const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};
const fileOf = (key, width, format) => `public/${key}-${width}.${format}`;
const isComplete = (name, entry) =>
  Boolean(entry?.widths.every((width) => Object.keys(kindOf(name).quality).every((format) => existsSync(fileOf(name, width, format)))));
const hasFull = (key) => key.startsWith("products/");
const isFullComplete = (key, entry) => !hasFull(key) || isComplete(`${key}-full`, entry?.full);
let prepared = 0;
let unchanged = 0;
const kept = [];
mkdirSync(path.dirname(MANIFEST), { recursive: true });

/** Writes every width up to the photo's own, and returns what the manifest records. */
async function writeSizes(name, photo, photoWidth, { ratio, widths, quality }) {
  const largest = Math.min(photoWidth, widths.at(-1));
  if (largest < widths.at(-1)) warnings.push(`${name}: only ${largest} px wide`);
  const available = [...widths.filter((width) => width < largest), largest];
  mkdirSync(path.dirname(fileOf(name, largest, "webp")), { recursive: true });
  for (const width of available) {
    const resized = sharp(photo).resize(width, Math.round(width / ratio));
    for (const [format, options] of Object.entries(quality)) {
      await resized.clone().toFormat(format, options).toFile(fileOf(name, width, format));
    }
  }
  return { width: largest, height: Math.round(largest / ratio), widths: available };
}

const save = (entries) => writeFileSync(MANIFEST, `${JSON.stringify(entries, null, 2)}\n`);

for (const key of expected.toSorted()) {
  const file = found.get(key);
  if (!file) {
    if (isComplete(key, previous[key]) && isFullComplete(key, previous[key])) {
      manifest[key] = previous[key];
      kept.push(key);
    }
    continue;
  }
  const bytes = readFileSync(file);
  const hash = createHash("sha256").update(SETTINGS).update(bytes).digest("hex").slice(0, 16);
  const known = previous[key]?.hash === hash ? previous[key] : undefined;
  const cardsDone = isComplete(key, known);
  const fullDone = isFullComplete(key, known);
  if (cardsDone && fullDone) {
    manifest[key] = known;
    unchanged += 1;
    continue;
  }
  // Turned upright first, so the sizes below are what the eye sees.
  const { data: photo, info } = await sharp(bytes).rotate().toColourspace("srgb").png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true });
  let entry = known;
  if (!cardsDone) {
    const kind = kindOf(key);
    const crop = await cropOf(key, photo, info, kind);
    const cropped = await sharp(photo).extract(crop).png({ compressionLevel: 1 }).toBuffer();
    const { channels } = await sharp(cropped).stats();
    const color = `#${channels.slice(0, 3).map((c) => Math.round(c.mean).toString(16).padStart(2, "0")).join("")}`;
    entry = { ...(await writeSizes(key, cropped, crop.width, kind)), color, hash };
  }
  if (hasFull(key)) {
    if (Math.abs(info.width / info.height - FULL.ratio) > 0.005) warnings.push(`${key}: ${info.width} x ${info.height} is not 2:3, so the full image loses its edges`);
    entry = { ...entry, full: fullDone ? known.full : await writeSizes(`${key}-full`, photo, info.width, FULL) };
  }
  manifest[key] = entry;
  prepared += 1;
  // After every photo, so that a stopped run picks up where it was.
  save({ ...previous, ...manifest });
}

save(manifest);

const keys = Object.keys(manifest);
const missing = expected.filter((key) => !manifest[key]);
console.log(`Images: ${keys.length} of ${expected.length} (${prepared} prepared, ${unchanged} unchanged).`);
for (const format of Object.keys(QUALITY)) {
  const files = keys.filter((key) => format in kindOf(key).quality).flatMap((key) => [
    ...manifest[key].widths.map((width) => fileOf(key, width, format)),
    ...(manifest[key].full?.widths ?? []).map((width) => fileOf(`${key}-full`, width, format)),
  ]);
  const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
  console.log(`  ${format}: ${files.length} files, ${Math.round(bytes / 1024)} KB`);
}
for (const key of keys.filter((k) => k.startsWith("hero/"))) {
  console.log(`  ${key}: ${manifest[key].widths.map((width) => `${width} px ${Math.round(statSync(fileOf(key, width, "webp")).size / 1024)} KB`).join(", ")}`);
}
if (kept.length) console.log(`Kept from an earlier run, no source photo now: ${kept.join(", ")}`);
for (const warning of warnings) console.log(`WARNING  ${warning}`);
console.log(missing.length ? `MISSING (${missing.length}):\n  ${missing.join("\n  ")}` : "Nothing is missing.");
