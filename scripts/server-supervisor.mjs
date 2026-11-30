/** Keep the production API and built website running without an open terminal. */
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
process.chdir(root);
process.loadEnvFile("server/.env");
const port = Number(process.env.PORT || 4000);
const healthUrl = `http://127.0.0.1:${port}/api/health`;
const logDir = resolve(dirname(process.env.DATABASE_URL?.slice(5) || ""), "logs");
mkdirSync(logDir, { recursive: true });
let child = null;
let stopping = false;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const record = (value) => {
  const day = new Date().toISOString().slice(0, 10);
  appendFileSync(join(logDir, `server-${day}.log`), `${new Date().toISOString()} ${value}`);
};

async function healthy() {
  try { return (await fetch(healthUrl, { signal: AbortSignal.timeout(4_000) })).ok; }
  catch { return false; }
}

function stop() {
  stopping = true;
  if (child && child.exitCode === null) child.kill();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);

while (!stopping) {
  // An already-running development or production server owns the port until it exits.
  if (await healthy()) { await wait(15_000); continue; }
  record("Starting AIVERA API\n");
  child = spawn(process.execPath, ["--import", "tsx", "server/src/index.ts"], {
    cwd: root, env: { ...process.env, NODE_ENV: "production" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (bytes) => record(bytes.toString()));
  child.stderr.on("data", (bytes) => record(bytes.toString()));
  let failures = 0;
  let ticks = 0;
  while (!stopping && child.exitCode === null) {
    await wait(15_000);
    ticks++;
    if (await healthy()) failures = 0;
    else if (ticks > 2 && ++failures >= 3) {
      record("Health check failed three times; restarting API\n");
      child.kill();
    }
  }
  if (child.exitCode !== null) record(`API exited with code ${child.exitCode}; retrying\n`);
  child = null;
  if (!stopping) await wait(10_000);
}
