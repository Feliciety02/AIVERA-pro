/** Capture the public pages and every visible full-menu screen for each demo role.
 * Run `npm run dev:demo -- --host 127.0.0.1`, then `npm run screenshots:roles`.
 * Uses the installed Microsoft Edge; no API, credentials, or target contact needed.
 */
import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const baseUrl = process.env.AIVERA_SCREENSHOT_URL ?? "http://127.0.0.1:5173";
const edgePath = process.env.AIVERA_EDGE_PATH ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const capturedOn = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Singapore" });
const output = resolve(`docs/screenshots/role-tour-${capturedOn}`);
const roles = [
  ["administrator", "Administrator", "admin@aivera.local"],
  ["assessor", "Security Tester", "assessor@aivera.local"],
  ["website-owner", "Website Owner", "developer@aivera.local"],
];
const publicPages = [
  ["Landing page", "/", "public-01-landing-page.png"],
  ["Sign in", "/login", "public-02-sign-in.png"],
  ["Create account", "/signup", "public-03-create-account.png"],
];

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function capture(page, item) {
  await page.goto(new URL(item.route, baseUrl).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  if (item.role !== "Public") {
    await page.locator("#main h1").first().waitFor({ timeout: 15000 });
    await page.locator("#main .animate-pulse").first().waitFor({ state: "hidden", timeout: 15000 });
    const body = await page.locator("#main").innerText();
    if (/something went wrong|unexpected error|page not found/i.test(body)) {
      throw new Error(`${item.role} ${item.route} rendered an error page`);
    }
  }
  if (item.focus) await page.locator(item.focus).scrollIntoViewIfNeeded();
  const file = join(output, item.file);
  await page.screenshot({ path: file, animations: "disabled", caret: "hide" });
  const { focus: _focus, ...record } = item;
  return { ...record, sha256: await sha256(file) };
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: edgePath, headless: true });
const manifest = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light", reducedMotion: "reduce" });
  await context.addInitScript(() => {
    localStorage.setItem("aegis-ui", JSON.stringify({
      state: { sidebarCollapsed: false, tutorialsEnabled: false, seenTours: [], showDemoNotices: true, simpleMode: false },
      version: 3,
    }));
  });
  const page = await context.newPage();
  for (const [label, route, file] of publicPages) {
    const item = await capture(page, { role: "Public", label, route, file });
    manifest.push(item);
    process.stdout.write(`${item.file}\n`);
  }
  for (const [id, role, email] of roles) {
    await page.goto(new URL("/login", baseUrl).href, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: new RegExp(email.replace(".", "\\.")) }).click();
    await page.locator('nav[aria-label="Main navigation"] a').first().waitFor();
    const links = await page.locator('nav[aria-label="Main navigation"] a').evaluateAll((anchors) => anchors.map((a) => ({
      label: a.textContent?.trim().replace(/\s+/g, " ") ?? "",
      route: new URL(a.href).pathname,
    })));
    if (links.length < 4) throw new Error(`${role} has only ${links.length} menu links`);
    for (const [index, link] of links.entries()) {
      const item = await capture(page, {
        role,
        label: link.label,
        route: link.route,
        file: `${id}-${String(index + 1).padStart(2, "0")}-${slug(link.label)}.png`,
      });
      manifest.push(item);
      process.stdout.write(`${item.file}\n`);
    }
    if (id === "assessor") {
      await page.goto(new URL("/dashboard", baseUrl).href, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Run practice scan" }).click();
      await page.waitForURL(/\/scans\/[^/]+$/);
      const scanRoute = new URL(page.url()).pathname;
      await page.getByRole("heading", { name: "Scan result" }).waitFor({ timeout: 30000 });
      await page.goto(new URL(`/ai-analyst?scan=${scanRoute.split("/").at(-1)}&mode=scan_interpretation`, baseUrl).href, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Analyse", exact: true }).click();
      await page.locator("#ai-answer").waitFor({ timeout: 15000 });
      const item = await capture(page, { role, label: "Completed scan", route: scanRoute, file: "assessor-11-completed-scan.png" });
      manifest.push(item);
      process.stdout.write(`${item.file}\n`);
      const aiItem = await capture(page, { role, label: "AI explanation", route: `/ai-analyst?scan=${scanRoute.split("/").at(-1)}&mode=scan_interpretation`, file: "assessor-12-ai-explanation.png", focus: "#ai-answer" });
      manifest.push(aiItem);
      process.stdout.write(`${aiItem.file}\n`);
    }
    // Switching roles through the account chooser records the actual demo persona.
  }
  await writeFile(join(output, "manifest.json"), JSON.stringify({
    capturedOn,
    mode: "browser demo, synthetic data",
    viewport: "1440x900",
    images: manifest,
  }, null, 2) + "\n");
} finally {
  await browser.close();
}
