import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

/**
 * Serves the existing production build (run `npm run build` first) and uses
 * the installed Google Chrome. One worker: this laptop runs out of memory
 * with two.
 */
const port = Number(process.env.E2E_PORT ?? 3310);
if (!existsSync(".next/BUILD_ID")) {
  throw new Error("No production build found. Run `npm run build` first.");
}

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  reporter: [["list"]],
  outputDir: "./test-results",
  use: { baseURL: `http://localhost:${port}`, channel: "chrome" },
  webServer: {
    command: `node node_modules/next/dist/bin/next start -p ${port}`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
  },
});
