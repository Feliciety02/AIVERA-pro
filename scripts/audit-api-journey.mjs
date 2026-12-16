/** Browser walkthrough of API mode against a disposable database and loopback site. */
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const root = path.resolve(import.meta.dirname, "..");
const password = "LocalLabTest#2026";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const folder = await mkdtemp(path.join(tmpdir(), "aivera-e2e-"));
const env = {
  ...process.env,
  DATABASE_URL: `file:${path.join(folder, "lab.db").replaceAll("\\", "/")}`,
  SEED_DEMO_PASSWORD: password,
  RUST_LOG: "trace",
  AIVERA_LIVE_SCANS_ENABLED: "true",
  AIVERA_ALLOWED_SCAN_HOSTS: "127.0.0.1",
  AIVERA_TRUST_PROXY: "false",
  GEMINI_API_KEY: "",
  AI_FALLBACK_BASE_URL: "",
  AI_FALLBACK_MODEL: "",
  AI_FALLBACK_2_BASE_URL: "",
  AI_FALLBACK_2_MODEL: "",
  AI_FALLBACK_3_BASE_URL: "",
  AI_FALLBACK_3_MODEL: "",
  AIVERA_SMTP_HOST: "",
  AIVERA_SMTP_USER: "",
  AIVERA_SMTP_PASSWORD: "",
  AIVERA_SMTP_FROM: "",
  NODE_ENV: "development",
};
const processes = [];
let browser;
let lab;

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

function start(args, extraEnv) {
  const child = spawn(process.execPath, args, { cwd: root, env: { ...env, ...extraEnv }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let output = "";
  child.stdout.on("data", (chunk) => { output = (output + chunk.toString()).slice(-2000); });
  child.stderr.on("data", (chunk) => { output = (output + chunk.toString()).slice(-2000); });
  processes.push({ child, get output() { return output; } });
  return processes.at(-1);
}

async function ready(url, processInfo) {
  for (let n = 0; n < 150; n++) {
    if (processInfo.child.exitCode !== null) throw new Error(`Process exited: ${processInfo.output}`);
    try { if ((await fetch(url)).ok) return; } catch { /* starting */ }
    await delay(200);
  }
  throw new Error(`Timed out waiting for ${url}: ${processInfo.output}`);
}

async function checked(request, method, url, data, expected = 200) {
  const response = await request[method](url, data === undefined ? undefined : { data });
  const body = await response.json();
  assert.equal(response.status(), expected, `${method.toUpperCase()} ${url}: ${JSON.stringify(body)}`);
  return body;
}

async function verifyPageSemantics(page, heading, action) {
  const headingNode = page.getByRole("heading", { name: heading }).first();
  const actionNode = page.getByRole("link", { name: action }).first();
  await headingNode.waitFor();
  await actionNode.waitFor();
  assert.match(await headingNode.ariaSnapshot(), /heading/);
  assert.match(await actionNode.ariaSnapshot(), /link/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
}

try {
  try {
    execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], { cwd: root, env, stdio: "pipe" });
    execFileSync(process.execPath, ["--import", "tsx", "server/src/seed.ts"], { cwd: root, env, stdio: "pipe" });
  } catch (error) {
    throw new Error(`Disposable database setup failed for ${env.DATABASE_URL}: ${error.stderr?.toString() || error.stdout?.toString() || error.message}`);
  }

  lab = createServer((_request, response) => {
    response.setHeader("Set-Cookie", "session_id=LOCAL_TEST_VALUE; Path=/");
    response.setHeader("Server", "aivera-local-lab/1.0");
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end("<!doctype html><title>Authorized local test</title><h1>Local lab</h1>");
  });
  await new Promise((resolve) => lab.listen(0, "127.0.0.1", resolve));
  const labPort = lab.address().port;
  const apiPort = await freePort();
  const webPort = await freePort();
  const web = `http://127.0.0.1:${webPort}`;
  const api = start(["--import", "tsx", "server/src/index.ts"], { PORT: String(apiPort), AIVERA_AUDIT_KEY: "local-audit-only-key", AIVERA_SECRET_KEY: "local-secret-only-key" });
  await ready(`http://127.0.0.1:${apiPort}/api/health`, api);
  const vite = start(["node_modules/vite/bin/vite.js", "--mode", "api", "--host", "127.0.0.1", "--port", String(webPort), "--strictPort"], { AIVERA_API_URL: `http://127.0.0.1:${apiPort}` });
  await ready(`${web}/api/health`, vite);

  browser = await chromium.launch({ ...(process.env.PLAYWRIGHT_BROWSER_PATH ? { executablePath: process.env.PLAYWRIGHT_BROWSER_PATH } : { channel: "msedge" }), headless: true });
  async function login(email) {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("aegis-ui", JSON.stringify({ state: { tutorialsEnabled: false, seenTours: [], simpleMode: true }, version: 3 })));
    await page.goto(`${web}/login`);
    await page.getByRole("button", { name: new RegExp(email.replaceAll(".", "\\."), "i") }).click();
    await page.getByLabel("Enter your password").fill(password);
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.waitForURL(/\/dashboard/);
    return { context, page };
  }

  const admin = await login("admin@aivera.local");
  await admin.page.goto(`${web}/users`);
  await admin.page.getByRole("heading", { name: "Users" }).waitFor();
  const project = await checked(admin.context.request, "post", `${web}/api/projects`, {
    name: "Authorized local lab", description: "Disposable loopback UI test", assessmentType: "web_application",
    ownerId: "usr-assessor", leadId: "usr-admin", remediationOwnerId: "usr-developer",
    memberIds: ["usr-admin", "usr-assessor", "usr-developer"], status: "in_progress",
    startDate: new Date().toISOString(), dueDate: new Date(Date.now() + 86400_000).toISOString(),
    objectives: "Check the local lab", notes: "Test fixture only",
  }, 201);
  const target = await checked(admin.context.request, "post", `${web}/api/targets`, {
    name: "Loopback lab site", url: `http://127.0.0.1:${labPort}/`, projectId: project.id,
    description: "Intentionally incomplete headers and a test cookie", assetType: "web_application",
    environment: "lab", owner: "AIVERA test suite", authorizationStatus: "authorized",
    authorizationReference: "LOCAL-LAB-TEST", authorizationConfirmed: true, testingNotes: "Loopback only",
    scope: { inScopeHosts: [`127.0.0.1:${labPort}`], allowedPaths: ["/"], excludedPaths: [],
      allowedCategories: ["session", "config_https", "info_disclosure"],
      allowedActivities: ["Security header review"], restrictedActivities: ["Active scanning"] },
  }, 201);
  await admin.context.close();

  const tester = await login("assessor@aivera.local");
  await tester.page.goto(`${web}/dashboard?target=${target.id}`);
  await tester.page.getByRole("heading", { name: "Scan Loopback lab site" }).waitFor();
  const scan = await checked(tester.context.request, "post", `${web}/api/scans/automated`, {
    name: "Real loopback inspector run", projectId: project.id, targetId: target.id,
    config: { tools: ["http_inspector"], categories: ["session", "config_https", "info_disclosure"],
      profile: "passive", timeLimitMinutes: 5, requestsPerSecond: 1, maxConcurrency: 1,
      outputFormat: "json", respectExclusions: true, scopeConfirmed: true, authenticated: false },
  }, 202);
  let state;
  let finished;
  for (let n = 0; n < 160; n++) {
    state = await checked(tester.context.request, "get", `${web}/api/bootstrap`);
    finished = state.scans.find((item) => item.id === scan.id);
    if (["completed", "failed"].includes(finished?.status)) break;
    await delay(250);
  }
  assert.equal(finished?.status, "completed", `${JSON.stringify(finished)}\n${api.output}`);
  await tester.page.goto(`${web}/scans/${scan.id}?target=${target.id}`);
  await tester.page.getByRole("heading", { name: "Scan result" }).waitFor();
  await tester.page.getByText(/checks ran.*skipped.*findings unverified/).waitFor();
  await tester.page.getByRole("status").filter({ hasText: /finding.*review/i }).first().waitFor();
  await verifyPageSemantics(tester.page, /Scan result/, /Review next finding/);
  await tester.page.getByRole("link", { name: /Review next finding/i }).click();
  await tester.page.waitForURL(/\/findings\/[^/?]+/);
  const findingId = new URL(tester.page.url()).pathname.split("/").pop();
  assert.equal(new URL(tester.page.url()).searchParams.get("scan"), scan.id);
  const finding = state.findings.find((item) => item.id === findingId);
  assert.ok(finding && ["pending", "needs_review"].includes(finding.verificationStatus));
  await tester.page.getByRole("link", { name: "Back to scan" }).waitFor();
  await verifyPageSemantics(tester.page, finding.title, /Back to scan/);
  await checked(tester.context.request, "post", `${web}/api/findings/${findingId}/verifications`, {
    toStatus: "confirmed", notes: "Observed the missing session cookie flag on the loopback lab response.",
    decisionReason: "Confirmed from the saved local lab response", evidenceReviewed: true,
  });
  state = await checked(tester.context.request, "get", `${web}/api/bootstrap`);
  const task = state.remediation.find((item) => item.findingId === findingId);
  assert.ok(task, "Confirmed finding should create a fix task");
  for (const other of state.findings.filter((item) => item.projectId === project.id && item.id !== findingId && ["pending", "needs_review"].includes(item.verificationStatus))) {
    await checked(tester.context.request, "post", `${web}/api/findings/${other.id}/verifications`, {
      toStatus: "rejected", notes: "Reviewed the saved local lab response and did not confirm this observation.",
      decisionReason: "Not confirmed by the local lab fixture", evidenceReviewed: true,
    });
  }
  await tester.context.close();

  const owner = await login("developer@aivera.local");
  await owner.page.goto(`${web}/remediation?target=${target.id}&scan=${scan.id}`);
  await owner.page.getByRole("heading", { name: /My fixes/ }).waitFor();
  await owner.page.getByRole("link", { name: /Back to scan from My fixes/ }).waitFor();
  await owner.page.getByRole("button", { name: new RegExp(task.code) }).click();
  await owner.page.getByRole("dialog").getByRole("link", { name: new RegExp(`Back to ${finding.code}`) }).waitFor();
  assert.match(await owner.page.getByRole("dialog").ariaSnapshot(), /Back to FND-/);
  await owner.page.getByRole("button", { name: "Start work" }).click();
  await owner.page.getByRole("dialog", { name: "Start work" }).getByRole("button", { name: "Start work" }).click();
  await owner.page.getByRole("dialog").getByRole("status").filter({ hasText: /In Progress/i }).waitFor();
  state = await checked(owner.context.request, "get", `${web}/api/bootstrap`);
  assert.equal(state.remediation.find((item) => item.id === task.id)?.status, "in_progress");
  await owner.context.close();

  const reviewer = await login("admin@aivera.local");
  state = await checked(reviewer.context.request, "get", `${web}/api/bootstrap`);
  const report = state.reports.find((item) => item.projectId === project.id && item.status === "draft");
  assert.ok(report, "Finished review should create an automatic report draft");
  await reviewer.page.goto(`${web}/reports?target=${target.id}&scan=${scan.id}`);
  await reviewer.page.getByRole("heading", { name: /Reports/ }).waitFor();
  await reviewer.page.getByText(report.code).first().waitFor();
  await reviewer.page.getByRole("link", { name: /Back to scan from Reports/ }).waitFor();
  await verifyPageSemantics(reviewer.page, /Reports/, /Back to scan from Reports/);
  await reviewer.context.close();
  console.log("API UI audit passed: three roles, real loopback scan, review, automatic fix task, owner action, report draft, 375px layout, and accessibility-tree checks.");
} finally {
  await browser?.close();
  for (const item of processes.reverse()) {
    if (item.child.exitCode === null) {
      item.child.kill();
      await Promise.race([
        new Promise((resolve) => item.child.once("exit", resolve)),
        delay(5000),
      ]);
    }
  }
  if (lab) await new Promise((resolve) => lab.close(resolve));
  const tempRoot = path.resolve(tmpdir()) + path.sep;
  if (!path.resolve(folder).startsWith(tempRoot) || !path.basename(folder).startsWith("aivera-e2e-")) throw new Error("Refusing to remove an unexpected audit directory");
  await rm(folder, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 });
}
