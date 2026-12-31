// npm run check:tokens. Fails when:
//  1. a raw hex, rgb() or hsl() colour, or a --palette-* token, appears in src/ outside tokens.css;
//  2. var(--font-display) appears outside typography.css, which keeps it at 44px and above;
//  3. a motion token differs between tokens.css and src/lib/motion.ts;
//  4. a listed contrast pair is below WCAG AA (4.5:1);
//  5. an icon file holds a colour that is not a token. Those files cannot use CSS
//     variables, so they, and only they, may hold the hex values themselves.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { motionTokens } from "../src/lib/motion.ts";

const TOKENS_FILE = "src/styles/tokens.css";
const TYPOGRAPHY_FILE = "src/styles/typography.css";
const ICON_FILES = ["public/icon.svg", "public/manifest.webmanifest", "src/generated/brand.json"];
const AA = 4.5;
const PAIRS = [
  ["--color-text", "--color-bg"],
  ["--color-text", "--color-bg-alt"],
  ["--color-text-muted", "--color-bg"],
  ["--color-text-muted", "--color-bg-alt"],
  ["--color-text-inverse", "--color-bg-inverse"],
  ["--color-text-muted-inverse", "--color-bg-inverse"],
  ["--color-accent", "--color-bg-inverse"],
  ["--color-on-accent", "--color-accent"],
];

const problems = [];

// 1 and 2. Raw colours, display font
const files = readdirSync("src", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(css|tsx?|m?js|svg)$/.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name).split(path.sep).join("/"))
  .filter((file) => file !== TOKENS_FILE);
const rules = [
  ["raw hex colour", /(?<![\w&/])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i],
  ["raw colour function", /\b(?:rgba?|hsla?)\s*\(/i],
  ["raw palette token", /--palette-/],
  ["display font outside typography.css", /var\(\s*--font-display\b/],
];
for (const file of files) {
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      for (const [name, re] of rules) {
        if (file === TYPOGRAPHY_FILE && name.startsWith("display font")) continue;
        if (re.test(line)) problems.push(`${file}:${i + 1}  ${name}  ${line.trim()}`);
      }
    });
}

// 3. Motion parity
const css = readFileSync(TOKENS_FILE, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = new Map([...css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)].map((m) => [m[1], m[2].trim()]));
const motionNames = new Set([...Object.keys(motionTokens), ...[...tokens.keys()].filter((n) => n.startsWith("--motion-"))]);
for (const name of motionNames) {
  if (tokens.get(name) !== motionTokens[name]) {
    problems.push(`${name}: tokens.css "${tokens.get(name)}" differs from motion.ts "${motionTokens[name]}"`);
  }
}

// 5. Icon files, written by npm run brand:icons
const palette = new Set([...tokens].filter(([name]) => name.startsWith("--palette-")).map(([, value]) => value.toLowerCase()));
for (const file of ICON_FILES) {
  const text = readFileSync(file, "utf8");
  const colours = text.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
  if (!colours.length) problems.push(`${file}: no colour found`);
  for (const colour of colours) if (!palette.has(colour.toLowerCase())) problems.push(`${file}: ${colour} is not a token colour (npm run brand:icons)`);
  if (/\b(?:rgba?|hsla?)\s*\(/i.test(text)) problems.push(`${file}: raw colour function`);
}

// 4. Contrast
function resolve(name) {
  const value = tokens.get(name);
  if (!value) throw new Error(`Unknown token ${name}`);
  const ref = /^var\((--[a-z0-9-]+)\)$/i.exec(value);
  return ref ? resolve(ref[1]) : value;
}
/** [r, g, b, alpha] from #RRGGBB or rgb(r g b / a). */
function parse(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) return [0, 2, 4].map((i) => Number.parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(value);
  if (rgb) return rgb.slice(1).map(Number);
  throw new Error(`Cannot read colour ${value}`);
}
const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
function luminance(rgb) {
  const [r, g, b] = rgb.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function report(label, ratio) {
  console.log(`  ${ratio >= AA ? "ok  " : "FAIL"} ${ratio.toFixed(2).padStart(5)}  ${label}`);
  if (ratio < AA) problems.push(`contrast ${label}: ${ratio.toFixed(2)} is below ${AA}`);
}
for (const [fg, bg] of PAIRS) report(`${fg} on ${bg}`, contrast(parse(resolve(fg)), parse(resolve(bg))));
// Worst case for glass: the scrim over a pure white photo.
const glass = over(parse(resolve("--color-glass-scrim")), parse(resolve("--palette-white")));
report("--color-text-inverse on --color-glass-scrim over white", contrast(parse(resolve("--color-text-inverse")), glass));
// A glass button: its white fill over the strong scrim over a pure white photo.
const strong = over(parse(resolve("--color-glass-scrim-strong")), parse(resolve("--palette-white")));
report("--color-text-inverse on --color-glass-fill over --color-glass-scrim-strong", contrast(parse(resolve("--color-text-inverse")), over(parse(resolve("--color-glass-fill")), strong)));
// And for the light glass: over a pure black photo.
const lightGlass = over(parse(resolve("--color-glass-light-scrim")), parse(resolve("--palette-black")));
report("--color-text on --color-glass-light-scrim over black", contrast(parse(resolve("--color-text")), lightGlass));

if (problems.length) {
  console.error(`\ncheck:tokens found ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`check:tokens passed (${files.length} files, ${motionNames.size} motion tokens).`);
