/** Refresh the README gallery from the latest three-role browser demo capture. */
import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const screenshotRoot = "docs/screenshots";
const tours = (await readdir(resolve(screenshotRoot)))
  .filter((name) => /^role-tour-\d{4}-\d{2}-\d{2}$/.test(name))
  .sort();
const archive = `${screenshotRoot}/${tours.at(-1)}`;
if (!tours.length) throw new Error("No role tour capture found");
const { images, capturedOn, mode, viewport } = JSON.parse(
  await readFile(resolve(archive, "manifest.json"), "utf8"),
);
const roles = [
  ["Public", "Public pages", "Explore AIVERA and reach the account entry points."],
  ["Administrator", "Administrator", "Manage access, projects, authorized websites, and final approvals."],
  ["Security Tester", "Security Tester", "Scan authorized websites, review evidence, and retest fixes."],
  ["Website Owner", "Website Owner", "Track assigned fixes and share what changed."],
];
const descriptions = {
  "Landing page": "Platform introduction",
  "Sign in": "Account access",
  "Create account": "New account request",
  Home: "Role overview",
  Analytics: "Assessment trends",
  Projects: "Assessment projects",
  Websites: "Authorized websites",
  "My websites": "Assigned websites",
  Scans: "Scan status and history",
  "Completed scan": "Sample AI explanation and one-click finding review",
  "AI explanation": "Overall assessment, key insights, and actions",
  Checklists: "Guided security checks",
  Findings: "Evidence and review decisions",
  Fixes: "Remediation and retests",
  "My fixes": "Assigned remediation work",
  Reports: "Assessment reports",
  "Activity log": "Recorded activity",
  Users: "Accounts and roles",
  "Testing tools": "Tool connection status",
  Settings: "App preferences",
};

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const sections = roles.map(([role, heading, description]) => {
  const entries = images.filter((image) => image.role === role);
  if (!entries.length) throw new Error(`Missing screenshots for ${role}`);
  const rows = [];
  for (let i = 0; i < entries.length; i += 2) {
    const cells = entries.slice(i, i + 2).map((item, offset) => {
      const path = `${archive}/${item.file}`;
      return `    <td align="center" width="50%"><a href="${path}"><img src="${path}" width="510" alt="${esc(`${role} — ${item.label} screen in AIVERA`)}"></a><br><strong>${i + offset + 1} · ${esc(item.label)}</strong><br><sub>${esc(descriptions[item.label] ?? item.label)}</sub></td>`;
    });
    rows.push(`  <tr>\n${cells.join("\n")}\n  </tr>`);
  }
  return `### ${heading}\n\n${description}\n\n<table>\n${rows.join("\n")}\n</table>`;
});

const date = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${capturedOn}T00:00:00Z`));
const intro = `These **${images.length} ${viewport.replace("x", " × ")} screenshots** show the current three-role interface, captured in Microsoft Edge on **${date}** using the **${mode}**. Empty states reflect the seeded demo data. The completed scan example uses a practice run and a manually requested sample AI explanation. Select an image to open it at full size. The [capture manifest](${archive}/README.md) lists routes and file hashes.`;
const readmePath = resolve("README.md");
let readme = await readFile(readmePath, "utf8");
const start = readme.indexOf("## App tour\n");
const end = readme.indexOf("## Roles\n", start);
if (start < 0 || end < 0) throw new Error("README gallery markers not found");
readme = readme.slice(0, start) + `## App tour\n\n${intro}\n\n${sections.join("\n\n")}\n\n` + readme.slice(end);
readme = readme.replace(/Older Security Lead and Viewer accounts are mapped to current roles for compatibility\. The screenshots above document the earlier five-role interface\.\n\n/, "");
readme = readme.replace(/^\| Screenshots \|[^\n]+$/m, `| Screenshots | [capture manifest](${archive}/README.md) | Every image shown above |`);
await writeFile(readmePath, readme);

const archiveDoc = `# AIVERA role tour captures\n\nCaptured on **${capturedOn}** in Microsoft Edge, at **${viewport}**, with the local browser demo and seeded synthetic data. No target was contacted. The screenshots are viewport captures, unedited after capture. The completed scan uses a practice run; its sample AI explanation was requested manually and was not produced by a model. The root [README](../../../README.md#app-tour) displays all ${images.length} images.\n\nRun \`npm run dev:demo -- --host 127.0.0.1\` and then \`npm run screenshots:roles\` to recapture. Run \`npm run readme:role-tour\` to refresh the gallery and this manifest. See [manifest.json](manifest.json) for full SHA-256 hashes.\n\n| Role | Screen | Route | File | SHA-256 prefix |\n| --- | --- | --- | --- | --- |\n${images.map((item) => `| ${item.role} | ${item.label} | \`${item.route}\` | [${item.file}](${item.file}) | \`${item.sha256.slice(0, 12)}\` |`).join("\n")}\n`;
await writeFile(resolve(archive, "README.md"), archiveDoc);
console.log(`Updated README.md and capture manifest with ${images.length} screenshots.`);
