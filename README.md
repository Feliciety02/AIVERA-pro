<p align="center">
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

These **33 1440 × 900 screenshots** show the current three-role interface, captured in Microsoft Edge on **December 2, 2026** using the **browser demo, synthetic data**. Empty states reflect the seeded demo data. The completed scan example uses a practice run and a manually requested sample AI explanation. Select an image to open it at full size. The [capture manifest](docs/screenshots/role-tour-2026-12-02/README.md) lists routes and file hashes.

### Public pages

Explore AIVERA and reach the account entry points.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/public-01-landing-page.png"><img src="docs/screenshots/role-tour-2026-12-02/public-01-landing-page.png" width="510" alt="Public — Landing page screen in AIVERA"></a><br><strong>1 · Landing page</strong><br><sub>Platform introduction</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/public-02-sign-in.png"><img src="docs/screenshots/role-tour-2026-12-02/public-02-sign-in.png" width="510" alt="Public — Sign in screen in AIVERA"></a><br><strong>2 · Sign in</strong><br><sub>Account access</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/public-03-create-account.png"><img src="docs/screenshots/role-tour-2026-12-02/public-03-create-account.png" width="510" alt="Public — Create account screen in AIVERA"></a><br><strong>3 · Create account</strong><br><sub>New account request</sub></td>
  </tr>
</table>

### Administrator

Manage access, projects, authorized websites, and final approvals.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-01-home.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-01-home.png" width="510" alt="Administrator — Home screen in AIVERA"></a><br><strong>1 · Home</strong><br><sub>Role overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-02-analytics.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-02-analytics.png" width="510" alt="Administrator — Analytics screen in AIVERA"></a><br><strong>2 · Analytics</strong><br><sub>Assessment trends</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-03-projects.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-03-projects.png" width="510" alt="Administrator — Projects screen in AIVERA"></a><br><strong>3 · Projects</strong><br><sub>Assessment projects</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-04-websites.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-04-websites.png" width="510" alt="Administrator — Websites screen in AIVERA"></a><br><strong>4 · Websites</strong><br><sub>Authorized websites</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-05-scans.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-05-scans.png" width="510" alt="Administrator — Scans screen in AIVERA"></a><br><strong>5 · Scans</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-06-checklists.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-06-checklists.png" width="510" alt="Administrator — Checklists screen in AIVERA"></a><br><strong>6 · Checklists</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-07-findings.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-07-findings.png" width="510" alt="Administrator — Findings screen in AIVERA"></a><br><strong>7 · Findings</strong><br><sub>Evidence and review decisions</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-08-fixes.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-08-fixes.png" width="510" alt="Administrator — Fixes screen in AIVERA"></a><br><strong>8 · Fixes</strong><br><sub>Remediation and retests</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-09-reports.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-09-reports.png" width="510" alt="Administrator — Reports screen in AIVERA"></a><br><strong>9 · Reports</strong><br><sub>Assessment reports</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-10-activity-log.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-10-activity-log.png" width="510" alt="Administrator — Activity log screen in AIVERA"></a><br><strong>10 · Activity log</strong><br><sub>Recorded activity</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-11-users.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-11-users.png" width="510" alt="Administrator — Users screen in AIVERA"></a><br><strong>11 · Users</strong><br><sub>Accounts and roles</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-12-testing-tools.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-12-testing-tools.png" width="510" alt="Administrator — Testing tools screen in AIVERA"></a><br><strong>12 · Testing tools</strong><br><sub>Tool connection status</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/administrator-13-settings.png"><img src="docs/screenshots/role-tour-2026-12-02/administrator-13-settings.png" width="510" alt="Administrator — Settings screen in AIVERA"></a><br><strong>13 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

### Security Tester

Scan authorized websites, review evidence, and retest fixes.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-01-home.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-01-home.png" width="510" alt="Security Tester — Home screen in AIVERA"></a><br><strong>1 · Home</strong><br><sub>Role overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-02-analytics.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-02-analytics.png" width="510" alt="Security Tester — Analytics screen in AIVERA"></a><br><strong>2 · Analytics</strong><br><sub>Assessment trends</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-03-projects.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-03-projects.png" width="510" alt="Security Tester — Projects screen in AIVERA"></a><br><strong>3 · Projects</strong><br><sub>Assessment projects</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-04-websites.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-04-websites.png" width="510" alt="Security Tester — Websites screen in AIVERA"></a><br><strong>4 · Websites</strong><br><sub>Authorized websites</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-05-scans.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-05-scans.png" width="510" alt="Security Tester — Scans screen in AIVERA"></a><br><strong>5 · Scans</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-06-checklists.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-06-checklists.png" width="510" alt="Security Tester — Checklists screen in AIVERA"></a><br><strong>6 · Checklists</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-07-findings.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-07-findings.png" width="510" alt="Security Tester — Findings screen in AIVERA"></a><br><strong>7 · Findings</strong><br><sub>Evidence and review decisions</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-08-fixes.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-08-fixes.png" width="510" alt="Security Tester — Fixes screen in AIVERA"></a><br><strong>8 · Fixes</strong><br><sub>Remediation and retests</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-09-reports.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-09-reports.png" width="510" alt="Security Tester — Reports screen in AIVERA"></a><br><strong>9 · Reports</strong><br><sub>Assessment reports</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-10-settings.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-10-settings.png" width="510" alt="Security Tester — Settings screen in AIVERA"></a><br><strong>10 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-11-completed-scan.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-11-completed-scan.png" width="510" alt="Security Tester — Completed scan screen in AIVERA"></a><br><strong>11 · Completed scan</strong><br><sub>Sample AI explanation and one-click finding review</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/assessor-12-ai-explanation.png"><img src="docs/screenshots/role-tour-2026-12-02/assessor-12-ai-explanation.png" width="510" alt="Security Tester — AI explanation screen in AIVERA"></a><br><strong>12 · AI explanation</strong><br><sub>Overall assessment, key insights, and actions</sub></td>
  </tr>
</table>

### Website Owner

Track assigned fixes and share what changed.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/website-owner-01-home.png"><img src="docs/screenshots/role-tour-2026-12-02/website-owner-01-home.png" width="510" alt="Website Owner — Home screen in AIVERA"></a><br><strong>1 · Home</strong><br><sub>Role overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/website-owner-02-my-websites.png"><img src="docs/screenshots/role-tour-2026-12-02/website-owner-02-my-websites.png" width="510" alt="Website Owner — My websites screen in AIVERA"></a><br><strong>2 · My websites</strong><br><sub>Assigned websites</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/website-owner-03-my-fixes.png"><img src="docs/screenshots/role-tour-2026-12-02/website-owner-03-my-fixes.png" width="510" alt="Website Owner — My fixes screen in AIVERA"></a><br><strong>3 · My fixes</strong><br><sub>Assigned remediation work</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/website-owner-04-reports.png"><img src="docs/screenshots/role-tour-2026-12-02/website-owner-04-reports.png" width="510" alt="Website Owner — Reports screen in AIVERA"></a><br><strong>4 · Reports</strong><br><sub>Assessment reports</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-12-02/website-owner-05-settings.png"><img src="docs/screenshots/role-tour-2026-12-02/website-owner-05-settings.png" width="510" alt="Website Owner — Settings screen in AIVERA"></a><br><strong>5 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

## Roles

| Current role | Main work |
| --- | --- |
| **Administrator** | Manages access and projects, authorizes websites, signs off high-impact findings, and approves fix closure and final reports |
| **Security Tester** | Scans authorized websites, reviews evidence, confirms or rejects findings, retests fixes, and drafts reports |
| **Website Owner** | Works assigned fixes and records what changed and where the tester can check it |

## Scan results and AI

Open a completed scan to see the result count, any saved AI explanation, and a **Review findings** button together. The [completed scan screenshot](docs/screenshots/role-tour-2026-12-02/assessor-11-completed-scan.png) shows this view with synthetic practice results.

The [AI explanation view](docs/screenshots/role-tour-2026-12-02/assessor-12-ai-explanation.png) leads with an overall assessment, then shows the main evidence-backed insights, prioritized actions, possible impact, and verification steps. Links open the source scan or finding. Supporting details retain additional actions, evidence, limitations, and the data sent to the model.

In API mode, a real scan automatically gets an AI interpretation and fix guidance for up to three findings **when an AI provider is configured**. If AI is unavailable, the scan still finishes and shows its findings; you can request an explanation from the scan page later. Imported and practice scans do not automatically call AI. The screenshot's sample explanation was requested manually in the browser demo.

AI output is advice, not a verified result. A tester checks each finding and records a decision. After all findings in a project are reviewed and at least one is confirmed, API mode prepares a report draft with a count-based summary for human review; an AI-written assessment summary is available on request.

## How it works

1. The administrator creates a project and authorizes a website after written permission is recorded. Testing is blocked until authorization is complete.
2. The tester runs a scan or imports tool output, then reviews each pending finding. A full website scan or import cannot start again for that website until its pending findings are decided.
3. The tester confirms or rejects each finding from evidence. A confirmation creates a fix task; critical and high findings need a separate administrator sign-off.
4. The website owner changes the application and records what changed and where it is deployed. A narrow automatic recheck may suggest a result, but the tester checks the original issue and records **Still there** or **Issue is gone**. This fix retest does not require another full website scan.
5. The administrator approves closure after a passed retest. The tester can draft a project report after review while fixes continue; the administrator approves the final report. Pending findings are flagged during report creation and are excluded from confirmed results.

A failed retest returns the task to the owner. Rejected findings do not create fix tasks. AI suggestions never replace a person's decision. See the [system design](docs/System-Design.md) for the detailed workflow.

## Run locally

You need **Node.js 22 or newer** and npm. SQLite is bundled through the app dependencies. For the full API mode, set a password of your choice as `SEED_DEMO_PASSWORD` in `server/.env` before seeding a **fresh development database**:

```powershell
npm install
Copy-Item server/.env.example server/.env
# Set SEED_DEMO_PASSWORD in server/.env
npm run db:setup
npm run dev:full
```

Open **http://localhost:5173**. Sign in as `admin@aivera.local` with the password you set. The API runs at `http://localhost:4000/api`. `db:setup` loads starting data only into a new, empty database; on an existing one it leaves your data alone.

To explore the synthetic browser demo without an API or database:

```powershell
npm install
npm run dev:demo
```

Nmap, ZAP, and AI credentials are optional for local setup. Live assessments require separate configuration and authorization; follow the [setup guide](docs/SETUP.md#7-live-scanning) and [authorized target lab plan](docs/Authorized-Target-Lab.md).

## Security and validation

API mode checks role permissions and target scope on assessment actions, requires a human decision on findings, and records supported actions in a tamper-evident activity log. Browser demo records and scans are labelled synthetic or simulated. The [project guide](docs/PROJECT_GUIDE.md) describes the controls and current limits in detail.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check frontend and server TypeScript |
| `npm run lint` | Run the repository's dependency-free syntax, unsafe-code, and accessibility markup checks |
| `npm run test:scan-scope` | Test scan scope and safety rules |
| `npm run test:e2e` | Test the persisted workflow |
| `node scripts/audit-api-journey.mjs` | Exercise the API UI with three roles against a disposable loopback database |
| `npm run build:api` | Build the API-mode frontend |

The automated browser checks cover keyboard access and accessibility-tree labels. Use the [Windows screen reader listening pass](docs/SCREEN_READER_QA.md) for the final spoken-output check.

## Explore the repository

| Area | Start here | What you will find |
| --- | --- | --- |
| App routes | [src/app/router.tsx](src/app/router.tsx) | Public and role-aware pages |
| UI screens | [src/pages/](src/pages/) | Projects, scans, findings, remediation, and reports |
| Demo state | [src/stores/](src/stores/) | Synthetic data and browser persistence |
| API | [server/src/routes/](server/src/routes/) | Authentication, workflow, and assessment endpoints |
| Database | [server/prisma/](server/prisma/) | Prisma schema and migrations |
| Screenshots | [capture manifest](docs/screenshots/role-tour-2026-12-02/README.md) | Every image shown above |
| Setup | [docs/SETUP.md](docs/SETUP.md) | Configuration and operating guide |
| Design | [docs/System-Design.md](docs/System-Design.md) | Architecture and finding lifecycle |
| Detailed notes | [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) | Module status, demo walk-through, and implementation limits |
