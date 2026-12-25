// Starts `next start` on the existing production build (or `next dev`, for
// pages that exist only in development) and stops its whole process tree, so
// the scripts never leave a server running.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

export async function startProdServer(port, { dev = false } = {}) {
  if (!dev && !existsSync(".next/BUILD_ID")) throw new Error("No production build found. Run `npm run build` first.");
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", dev ? "dev" : "start", "-p", String(port)], { stdio: "ignore" });
  const stop = () => {
    if (child.exitCode !== null || child.killed) return;
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    child.kill();
  };
  process.on("exit", stop);
  process.on("SIGINT", () => process.exit(130));
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 120; i += 1) {
    // Exits at once when the port is taken: never measure someone else's server.
    if (child.exitCode !== null) throw new Error(`next ${dev ? "dev" : "start"} exited; is port ${port} in use?`);
    try {
      if ((await fetch(url)).ok) return { url, stop };
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  stop();
  throw new Error(`next ${dev ? "dev" : "start"} did not answer on ${url}`);
}
