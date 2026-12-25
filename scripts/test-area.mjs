// npm run test:area -- <name> [playwright args]: runs tests/e2e/<name>.spec.ts
// on the existing production build.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";

const [area, ...rest] = process.argv.slice(2);
const spec = `tests/e2e/${area}.spec.ts`;
if (!area || !existsSync(spec)) {
  const areas = readdirSync("tests/e2e").filter((f) => f.endsWith(".spec.ts")).map((f) => f.replace(".spec.ts", ""));
  console.error(`Usage: npm run test:area -- <name>\nAreas: ${areas.join(", ")}`);
  process.exit(1);
}
const result = spawnSync(process.execPath, ["node_modules/@playwright/test/cli.js", "test", spec, ...rest], { stdio: "inherit" });
process.exit(result.status ?? 1);
