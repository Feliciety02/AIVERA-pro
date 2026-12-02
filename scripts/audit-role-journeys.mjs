import { chromium } from "playwright-core";

const browser = await chromium.launch({ ...(process.env.PLAYWRIGHT_BROWSER_PATH ? { executablePath: process.env.PLAYWRIGHT_BROWSER_PATH } : { channel: "msedge" }), headless: true });
const base = process.env.AIVERA_AUDIT_URL ?? "http://127.0.0.1:5173";

async function tabTo(page, pattern, max = 100) {
  const visited = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return { name: "", href: "", visible: false };
      const label = el?.id && document.querySelector(`label[for="${el.id}"]`)?.textContent?.trim();
      return { name: el?.getAttribute("aria-label") || label || el?.closest("label")?.textContent?.trim().replace(/\s+/g, " ") || el?.textContent?.trim().replace(/\s+/g, " ") || "", href: el?.getAttribute("href") || "", visible: el?.matches(":focus-visible") };
    });
    if (!visited.includes(focused.name)) visited.push(focused.name.slice(0, 70));
    if (pattern.test(focused.name) || pattern.test(focused.href)) {
      if (!focused.visible) throw new Error(`Focus not visible: ${focused.name}`);
      return focused.name;
    }
  }
  throw new Error(`Could not reach ${pattern} by Tab; visited ${visited.join(" | ")}`);
}

async function activate(page, pattern) {
  const name = await tabTo(page, pattern);
  await page.keyboard.press("Enter");
  return name;
}

async function inspect(page, label, scope = "main") {
  const result = await page.evaluate((scope) => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll(`${scope} button, ${scope} a, ${scope} input, ${scope} select`)]
      .filter((el) => { const box = el.getBoundingClientRect(); return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest('[aria-hidden="true"]'); })
      .map((el) => ({ name: el.getAttribute("aria-label") || el.textContent?.trim().replace(/\s+/g, " ").slice(0, 45) || el.tagName, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width < 24 || box.height < 24)
      .slice(0, 12)
      .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
    unnamed: [...document.querySelectorAll(`${scope} button, ${scope} a, ${scope} input, ${scope} select`)]
      .filter((el) => { const box = el.getBoundingClientRect(); return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest('[aria-hidden="true"]'); })
      .filter((el) => !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !el.textContent?.trim() && !el.getAttribute("title") && !el.closest("label") && !(el.id && document.querySelector(`label[for="${el.id}"]`)) && !(el instanceof HTMLInputElement && (el.labels?.length || el.placeholder)))
      .slice(0, 12).map((el) => el.outerHTML.slice(0, 110)),
  }), scope);
  console.log(JSON.stringify({ label, url: new URL(page.url()).pathname, ...result }));
}

async function announcements(page) {
  return page.evaluate(() => [...document.querySelectorAll('[role="status"], [role="alert"], [aria-live]')]
    .map((el) => el.textContent?.trim().replace(/\s+/g, " ").slice(0, 120))
    .filter(Boolean).slice(0, 8));
}

let sharedState;
try {
  for (const [role, email] of [["administrator", "admin@aivera.local"], ["security tester", "assessor@aivera.local"], ["website owner", "developer@aivera.local"]]) {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce", storageState: role === "website owner" ? sharedState : undefined });
    const page = await context.newPage();
    await page.addInitScript((persona) => {
      localStorage.setItem("aegis-ui", JSON.stringify({ state: { tutorialsEnabled: false, seenTours: [], simpleMode: true }, version: 3 }));
      if (persona === "website owner") localStorage.setItem("aegis-demo-session", JSON.stringify({ state: { userId: null }, version: 1 }));
    }, role);
    await page.goto(`${base}/login`, { waitUntil: "networkidle" });
    await activate(page, new RegExp(email.replaceAll(".", "\\."), "i"));
    await page.getByRole("heading", { level: 1 }).waitFor();
    await inspect(page, `${role} home`);

    if (role === "security tester") {
      await activate(page, /Run practice scan/i);
      await page.waitForURL(/\/scans\/[^/?]+/);
      await page.getByRole("heading", { name: "Scan result" }).waitFor({ timeout: 30000 });
      await inspect(page, "tester completed scan");
      await activate(page, /Review next finding/i);
      await page.waitForURL(/\/findings\/[^/]+/);
      const reviewedFindingId = new URL(page.url()).pathname.split("/").pop();
      await inspect(page, "tester finding decision");
      await activate(page, /Yes, it's a real problem/i);
      await page.getByRole("dialog", { name: /Confirm vulnerability/i }).waitFor();
      await inspect(page, "tester decision dialog", '[role="dialog"]');
      await tabTo(page, /Decision reason/i);
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.type("Confirmed using the saved practice evidence.");
      await tabTo(page, /I checked the evidence/i);
      await page.keyboard.press("Space");
      await activate(page, /^Continue$/i);
      await activate(page, /^Confirm vulnerability$/i);
      await page.getByRole("dialog", { name: /Confirm vulnerability/i }).waitFor({ state: "hidden" });
      console.log(JSON.stringify({ label: "tester decision announcements", values: await announcements(page) }));
      await activate(page, /^Back to scan$/i);
      await page.getByRole("heading", { name: "Scan result" }).waitFor();
      await activate(page, new RegExp(reviewedFindingId, "i"));
      await page.getByRole("button", { name: "Create fix task" }).waitFor();
      await inspect(page, "tester saved decision");
      await activate(page, /Create fix task/i);
      await page.getByRole("dialog", { name: /Create fix task/i }).waitFor();
      await inspect(page, "tester fix dialog", '[role="dialog"]');
      await tabTo(page, /^Owner/i);
      await page.keyboard.press("Enter");
      await page.getByRole("option", { name: "UMERCH Website Owner" }).waitFor();
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      const chosenOwner = await page.locator("#r-owner").textContent();
      if (!chosenOwner.includes("Website Owner")) throw new Error(`Owner selection failed: ${chosenOwner}`);
      await activate(page, /^Create task$/i);
      await page.getByRole("dialog", { name: /Create fix task/i }).waitFor({ state: "hidden" });
      await activate(page, /Main menu/i);
      await activate(page, /^Fixes$/i);
      await page.waitForURL(/\/remediation\?/);
      const fixContext = new URL(page.url()).searchParams;
      if (!fixContext.get("target") || !fixContext.get("scan")) throw new Error("Fixes lost website or scan context");
      await inspect(page, "tester contextual fixes");
      await activate(page, /Main menu/i);
      await activate(page, /^Reports$/i);
      await page.waitForURL(/\/reports\?/);
      const reportContext = new URL(page.url()).searchParams;
      if (reportContext.get("target") !== fixContext.get("target") || reportContext.get("scan") !== fixContext.get("scan")) throw new Error("Reports lost website or scan context");
      await inspect(page, "tester contextual reports");
      await activate(page, /^Back to scan$/i);
      await page.waitForURL(/\/scans\/[^/?]+/);
      sharedState = await context.storageState();
    } else {
      await activate(page, /Main menu/i);
      await activate(page, role === "administrator" ? /^Users$/i : /^My fixes$/i);
      await inspect(page, role === "administrator" ? "administrator users" : "owner fixes");
      if (role === "administrator") {
        await page.locator('main tr[tabindex="0"]').first().waitFor();
        await activate(page, /UMERCH Security Tester/i);
        await page.getByRole("dialog", { name: /UMERCH Security Tester/i }).waitFor();
        await inspect(page, "administrator user editor", '[role="dialog"]');
        await activate(page, /Save user/i);
        await page.getByRole("dialog", { name: /UMERCH Security Tester/i }).waitFor({ state: "hidden" });
      } else {
        await activate(page, /REM-0001/i);
        await page.getByRole("dialog").waitFor();
        await inspect(page, "owner fix detail");
        await activate(page, /^Start work$/i);
        await page.getByRole("dialog", { name: /Start work/i }).waitFor();
        await inspect(page, "owner status dialog", '[role="dialog"]');
        await activate(page, /^Start work$/i);
        await page.getByRole("dialog", { name: /Start work/i }).waitFor({ state: "hidden" });
        console.log(JSON.stringify({ label: "owner status announcements", values: await announcements(page) }));
        await page.keyboard.press("Escape");
        await activate(page, /Main menu/i);
        await activate(page, /^Reports$/i);
        await inspect(page, "owner reports");
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
