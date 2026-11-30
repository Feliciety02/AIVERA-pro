/** Build the current README and label the November 2026 screenshot tour as historical. */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const archive = "docs/screenshots/role-tour-2026-11-16";
const { images, capturedOn, mode, viewport } = JSON.parse(
  await readFile(resolve(archive, "manifest.json"), "utf8"),
);
const roles = [
  ["Public", "Public pages", "Visitors can explore AIVERA and reach the account entry points."],
  ["Administrator", "Administrator", "Administrators oversee access, projects, assessments, settings, and reports."],
  ["Security Lead", "Security Lead", "Leads coordinate reviews, approvals, and final reports."],
  ["Security Assessor", "Security Assessor", "Assessors run authorized tests and verify findings against evidence."],
  ["Remediation Owner", "Remediation Owner", "Fix owners track assigned work and request retests."],
  ["Viewer", "Viewer", "Viewers follow project status and read available results."],
];

const screenDescriptions = {
  "Landing page": "Platform introduction",
  "Sign in": "Account access",
  "Create account": "New account request",
  "My work": "Work and activity overview",
  "Security Analytics": "Assessment trends and metrics",
  Projects: "Assessment projects",
  "Target Management": "Authorized targets and scope",
  Reconnaissance: "Hosts, services, and endpoints",
  "Scan Center": "Scan status and history",
  "Vulnerability Assessment": "Guided security checks",
  "AI Security Analyst": "AI-assisted evidence review",
  "Findings & Evidence": "Findings and supporting proof",
  "Risk Management": "Risk register and priorities",
  "Remediation Tracking": "Fixes and retest progress",
  Reports: "Assessment reports",
  "Activity Logs": "Recorded activity",
  "User Management": "Accounts and roles",
  Integrations: "Tool connection status",
  Settings: "App preferences",
};

const dashboardDescriptions = {
  Administrator: "Platform overview",
  "Security Lead": "Review and approval overview",
  "Security Assessor": "Assessment overview",
  "Remediation Owner": "Assigned fixes overview",
  Viewer: "Read-only project overview",
};

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const sections = roles.map(([role, heading, description]) => {
  const entries = images.filter((image) => image.role === role);
  const rows = [];
  for (let i = 0; i < entries.length; i += 2) {
    const cells = entries.slice(i, i + 2).map((item, offset) => {
      const path = `${archive}/${item.file}`;
      const caption = item.label === "Dashboard" ? dashboardDescriptions[role] : screenDescriptions[item.label];
      const alt = `${role} — ${item.label} screen in AIVERA`;
      return `    <td align="center" width="50%"><a href="${path}"><img src="${path}" width="510" alt="${esc(alt)}"></a><br><strong>${i + offset + 1} · ${esc(item.label)}</strong><br><sub>${esc(caption ?? item.label)}</sub></td>`;
    });
    rows.push(`  <tr>\n${cells.join("\n")}\n  </tr>`);
  }
  return `### ${heading}\n\n${description}\n\n<table>\n${rows.join("\n")}\n</table>`;
});

const date = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${capturedOn}T00:00:00Z`));
const readme = `<p align="center">
  <img src="docs/readme/banner.svg" width="1200" alt="AIVERA Pro logo and name with a PRO badge and a minimal scope radar of the authorized local target">
</p>

<h1 align="center">AIVERA Pro</h1>

<p align="center">The team edition of AIVERA: web security assessment, evidence review, remediation, and reporting across three current roles.</p>

<p align="center"><code>PRO edition</code> &nbsp; <code>Version 0.1.0</code> &nbsp; <code>React 19 + Vite 7</code> &nbsp; <code>Express + Prisma + SQLite</code> &nbsp; <code>Three team roles</code></p>

<p align="center">
  <a href="#run-locally"><img src="docs/readme/run-button.svg" width="216" alt="Run locally"></a>
  <br>
  <sub>Explore the browser demo with synthetic data, or run API mode against an authorized lab target.</sub>
</p>

<p align="center">
  <a href="#at-a-glance"><strong>At a glance</strong></a> &nbsp;·&nbsp;
  <a href="#app-tour"><strong>App tour</strong></a> &nbsp;·&nbsp;
  <a href="#roles"><strong>Roles</strong></a> &nbsp;·&nbsp;
  <a href="#how-it-works"><strong>How it works</strong></a> &nbsp;·&nbsp;
  <a href="#run-locally"><strong>Run locally</strong></a> &nbsp;·&nbsp;
  <a href="#explore-the-repository"><strong>Explore the repository</strong></a>
</p>

<p align="center"><sub><strong>PRO</strong> · team roles, remediation, retests, and approvals &nbsp;|&nbsp; Need a single-user scanner? See <a href="https://github.com/Feliciety02/AIVERA-lite"><strong>AIVERA Lite</strong></a></sub></p>

The browser demo uses synthetic data. API mode stores projects and findings in SQLite, enforces role and scope checks, and can run explicitly enabled assessments on an authorized lab target. AI assists with interpretation; a person confirms or rejects each finding.

## At a glance

<table>
  <tr>
    <td align="center" width="25%"><strong>01 · Scope</strong><br><sub>Projects, authorized targets, boundaries</sub></td>
    <td align="center" width="25%"><strong>02 · Assess</strong><br><sub>Recon, scans, checklists, tool output</sub></td>
    <td align="center" width="25%"><strong>03 · Verify</strong><br><sub>Evidence, human decisions, risk</sub></td>
    <td align="center" width="25%"><strong>04 · Resolve</strong><br><sub>Fixes, retests, approvals, reports</sub></td>
  </tr>
</table>

## App tour

These **${images.length} unedited ${viewport.replace("x", " × ")} screenshots** are a historical tour captured in Microsoft Edge on **${date}**. They show an earlier five-role interface; the current app uses the three roles described below. They use **${mode}**; empty states reflect the seeded demo data. Select an image to open it at full size. The [capture archive](${archive}/README.md) lists routes, capture details, and file hashes.

${sections.join("\n\n")}

## Roles

| Current role | Main work |
| --- | --- |
| **Administrator** | Manages access and projects, authorizes websites, signs off high-impact findings, and approves fix closure and final reports |
| **Security Tester** | Scans authorized websites, reviews evidence, confirms or rejects findings, retests fixes, and drafts reports |
| **Website Owner** | Works assigned fixes and records what changed and where the tester can check it |

Older Security Lead and Viewer accounts are mapped to current roles for compatibility. The screenshots above document the earlier five-role interface.

## How it works

1. The administrator creates a project and authorizes a website after written permission is recorded. Testing is blocked until authorization is complete.
2. The tester runs a scan or imports tool output, then reviews each pending finding. A full website scan or import cannot start again for that website until its pending findings are decided.
3. The tester confirms or rejects each finding from evidence. A confirmation creates a fix task; critical and high findings need a separate administrator sign-off.
4. The website owner changes the application and records what changed and where it is deployed. A narrow automatic recheck may suggest a result, but the tester checks the original issue and records **Still there** or **Issue is gone**. This fix retest does not require another full website scan.
5. The administrator approves closure after a passed retest. The tester can draft a project report after review while fixes continue; the administrator approves the final report. Pending findings are flagged during report creation and are excluded from confirmed results.

A failed retest returns the task to the owner. Rejected findings do not create fix tasks. AI suggestions never replace a person's decision. See the [system design](docs/System-Design.md) for the detailed workflow.

## Run locally

You need **Node.js 22 or newer** and npm. SQLite is bundled through the app dependencies. For the full API mode, set a password of your choice as \`SEED_DEMO_PASSWORD\` in \`server/.env\` before seeding a **fresh development database**:

\`\`\`powershell
npm install
Copy-Item server/.env.example server/.env
# Set SEED_DEMO_PASSWORD in server/.env
npm run db:setup
npm run dev:full
\`\`\`

Open **http://localhost:5173**. Sign in as \`admin@aivera.local\` with the password you set. The API runs at \`http://localhost:4000/api\`. \`db:setup\` loads starting data only into a new, empty database; on an existing one it leaves your data alone.

To explore the synthetic browser demo without an API or database:

\`\`\`powershell
npm install
npm run dev:demo
\`\`\`

Nmap, ZAP, and AI credentials are optional for local setup. Live assessments require separate configuration and authorization; follow the [setup guide](docs/SETUP.md#7-live-scanning) and [authorized target lab plan](docs/Authorized-Target-Lab.md).

## Security and validation

API mode checks role permissions and target scope on assessment actions, requires a human decision on findings, and records supported actions in a tamper-evident activity log. Browser demo records and scans are labelled synthetic or simulated. The [project guide](docs/PROJECT_GUIDE.md) describes the controls and current limits in detail.

| Command | Purpose |
| --- | --- |
| \`npm run typecheck\` | Check frontend and server TypeScript |
| \`npm run test:scan-scope\` | Test scan scope and safety rules |
| \`npm run test:e2e\` | Test the persisted workflow |
| \`npm run build:api\` | Build the API-mode frontend |

## Explore the repository

| Area | Start here | What you will find |
| --- | --- | --- |
| App routes | [src/app/router.tsx](src/app/router.tsx) | Public and role-aware pages |
| UI screens | [src/pages/](src/pages/) | Projects, scans, findings, remediation, and reports |
| Demo state | [src/stores/](src/stores/) | Synthetic data and browser persistence |
| API | [server/src/routes/](server/src/routes/) | Authentication, workflow, and assessment endpoints |
| Database | [server/prisma/](server/prisma/) | Prisma schema and migrations |
| Screenshots | [capture archive](${archive}/README.md) | Every image shown above |
| Setup | [docs/SETUP.md](docs/SETUP.md) | Configuration and operating guide |
| Design | [docs/System-Design.md](docs/System-Design.md) | Architecture and finding lifecycle |
| Detailed notes | [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) | Module status, demo walk-through, and implementation limits |
`;

await writeFile(resolve("README.md"), readme);

const archiveDoc = `# AIVERA role tour captures

Captured on **${capturedOn}** in Microsoft Edge, at **${viewport}**, with the local browser demo and seeded synthetic data. No target was contacted. The screenshots are viewport captures, unedited after capture. The root [README](../../../README.md#app-tour) displays all ${images.length} images.

Run \`npm run dev:demo -- --host 127.0.0.1\` and then \`npm run screenshots:roles\` to recapture. Run \`npm run readme:role-tour\` to refresh the gallery and this archive. See [manifest.json](manifest.json) for full SHA-256 hashes.

| Role | Screen | Route | File | SHA-256 prefix |
| --- | --- | --- | --- | --- |
${images.map((item) => `| ${item.role} | ${item.label} | \`${item.route}\` | [${item.file}](${item.file}) | \`${item.sha256.slice(0, 12)}\` |`).join("\n")}
`;
await writeFile(resolve(archive, "README.md"), archiveDoc);
console.log(`Updated README.md and capture archive with ${images.length} screenshots.`);
