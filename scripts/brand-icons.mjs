// npm run brand:icons
// Draws the monogram K and writes every icon file, public/manifest.webmanifest
// and src/generated/brand.json. The colours are read from src/styles/tokens.css:
// run it again when a token changes (check:tokens fails until then).
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { SITE_NAME } from "../src/lib/site.ts";

const css = readFileSync("src/styles/tokens.css", "utf8");
const token = (name) => {
  const value = new RegExp(`${name}:\\s*(#[0-9a-f]{6});`, "i").exec(css)?.[1];
  if (!value) throw new Error(`No hex value for ${name}`);
  return value;
};
const black = token("--palette-black");
const champagne = token("--palette-champagne");
const white = token("--palette-white");

// On a 64 grid, so 4 units are one pixel at 16 px: the ends of the stem fall on whole pixels.
const K = "M16 12h8v40h-8zM24 33 38.5 12H48.8L24 45zM29.6 31.5 36.2 22.7 50.5 52H40z";
const svg = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${black}"/><path fill="${champagne}" d="${K}"/></svg>\n`;
const png = (size, radius) => sharp(Buffer.from(svg(radius)), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico that holds PNG files, which every browser since Internet Explorer 11 reads. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const RADIUS = 14;
const small = await png(32, RADIUS);
writeFileSync("public/icon.svg", svg(RADIUS));
writeFileSync("public/icon-32.png", small);
writeFileSync("public/favicon.ico", ico([{ size: 16, data: await png(16, RADIUS) }, { size: 32, data: small }]));
// Full square: iOS rounds the corners itself.
writeFileSync("public/apple-touch-icon.png", await png(180, 0));
for (const size of [192, 512]) writeFileSync(`public/icon-${size}.png`, await png(size, RADIUS));

const manifest = {
  name: SITE_NAME,
  short_name: SITE_NAME,
  start_url: "/",
  display: "browser",
  theme_color: white,
  background_color: white,
  icons: [192, 512].map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
};
writeFileSync("public/manifest.webmanifest", `${JSON.stringify(manifest, null, 2)}\n`);
// For the viewport metadata, which cannot read a CSS variable.
writeFileSync("src/generated/brand.json", `${JSON.stringify({ themeColor: white }, null, 2)}\n`);
console.log("Icons, manifest.webmanifest and brand.json written.");
