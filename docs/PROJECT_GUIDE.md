# AIVERA project guide

Detailed implementation notes, workflows, module status, and operational details. Run commands from the repository root; code paths below are relative to it.

## Run it locally

**Full setup guide: [SETUP.md](SETUP.md).** It covers requirements, every `server/.env` setting, AI providers, live scanning, the UMERCH3.0 targets, backups and troubleshooting.

Requirements: **Node.js 22 or newer** (tested on 24) and npm. Nmap, OWASP ZAP and AI keys are optional.

```powershell
npm install                                # also generates the Prisma client
copy server\.env.example server\.env       # then set SEED_DEMO_PASSWORD (cp on macOS/Linux)
npm run db:setup                           # create the database and load the starting data
npm run dev:full                           # API on :4000 + web app on http://localhost:5173
```

Sign in with a seeded account (`admin@aivera.local`, `assessor@aivera.local`
or `developer@aivera.local`) using the password set as `SEED_DEMO_PASSWORD` in `server/.env`. Change it before any shared
deployment. An existing database from before the team roles gets the new accounts with `npm run db:accounts` (no reseed).

**Team roles and workflow:** Administrator, Security Tester and Website Owner are defined in
`src/lib/permissions.ts` and enforced by the server. People see only their projects. Nobody approves their own work:
an administrator signs off critical and high findings, approves closing fixes and makes reports final. Assignments are
automatic (`server/src/workflowRules.ts`): findings to the least busy tester, fix tasks with a due date by severity to
the website owner, retests to the confirming tester, approvals to an administrator, overdue fixes escalated, and open
work handed over when someone leaves. See [SETUP.md](SETUP.md#33-create-the-database) for the full table.

`npm run dev:full` reloads the API whenever a server file changes. On restart, queued or interrupted scans resume and reuse saved tool results; the tool that was running may be contacted again. For long scans, run `npm run server:start` and `npm run dev` in two terminals to avoid frequent restarts.

| Script | What it does |
|---|---|
| `npm run server:dev` | API with auto-reload (`http://localhost:4000/api`) |
| `npm run server:start` | API without auto-reload (use during long scans) |
| `npm run dev:demo` | Browser-only demo with synthetic data, no server |
| `npm run typecheck` / `test:scan-scope` / `test:e2e` / `build:api` | Checks to run before a demo or commit |
| `npm run dev:api` | Web app in API mode (proxies `/api` to the server) |
| `npm run db:migrate` / `db:seed` | Apply migrations / reload the UMERCH3.0 starting data |
| `npm run db:accounts` | Add missing starting accounts to an existing database without reseeding |
| `npm run build:api` then `NODE_ENV=production npm run server:start` | Single-origin production deployment (Express serves `dist/`) |

**Real AI (Google Gemini):** create a key at https://aistudio.google.com/apikey, then in `server/.env` set
`GEMINI_API_KEY=...` (and optionally `GEMINI_MODEL`, default `gemini-3.6-flash`) and restart the server. All six AI
modes then run on Gemini through the server (`server/src/ai/gemini.ts`, official `@google/genai` SDK):
evidence is redacted first (`server/src/ai/redact.ts`), output is forced into a JSON schema and validated, each
analysis stores the model name and the exact redacted text sent (shown under "Data sent to the AI model"), and
results never change a finding's verification status. Without a key the server uses the labelled demo samples.
Free-tier note: Google states free-tier content may be used to improve its products, use test/synthetic data only.

**Database:** the current server uses SQLite through Prisma's `better-sqlite3` adapter. A MySQL deployment
requires changing the Prisma provider and replacing the adapter in `server/src/db.ts` before running database setup.

**What the backend enforces (not just the UI):** bcrypt-hashed passwords, hashed session tokens in httpOnly
cookies, login throttling, role permissions on every write, target authorization + scope re-checked on every
import/simulation, verification rules (notes, reason, evidence attestation), remediation rules (passed retest +
approval before *Resolved*), and an append-only activity log. Live target contact occurs only through the explicitly enabled automated assessment or scope detection routes.

### Automated assessment in API mode

Install Nmap and Docker on the dedicated assessment machine, pull `ghcr.io/zaproxy/zaproxy:stable`, and set `AIVERA_LIVE_SCANS_ENABLED=true` plus `AIVERA_ALLOWED_SCAN_HOSTS=<exact lab host>` in `server/.env`. Register only an approved lab target with explicit hosts, paths, exclusions, and an authorization reference. On the website page, choose **Scan this website** for safe defaults, or **More options** to choose tools and depth, then **Scan website**. The API queues a background run, Nmap performs bounded TCP discovery, ZAP spiders inside a generated context with passive checks, and the server normalizes results into pending findings and evidence. Configured Gemini analysis automatically interprets the scan and drafts remediation for up to three findings. A tester must still verify every finding.

Before another full website scan or tool import for the same target, decide every pending or needs-review finding. The scan screen links directly to that review queue. A fix retest is different: the tester checks the original issue from **Fixes** and records **Still there** or **Issue is gone** without starting another full scan. Each completed rescan stays in scan history; recurring alerts reuse the existing finding instead of adding another review row, while new alerts enter a new review batch. Deleting a target from its detail page removes its scan history and related assessment records so it can be registered again. For older databases, `npm run db:dedupe` previews repeated unreviewed rows and `npm run db:dedupe -- --apply` consolidates them; back up the database before applying it. Old finding links redirect to the retained record.

Three tools can run: Nmap, OWASP ZAP, and AIVERA's own HTTP and TLS inspector (one plain GET plus TLS handshakes; it checks security headers, cookie flags, certificate validity and expiry, and whether TLS 1.0 or 1.1 is still accepted). Each tool needs its own permission in the target's scope. The Docker and Nmap executables are not bundled. See [the authorized target lab plan](Authorized-Target-Lab.md) before a live demonstration.

**Scan profiles.** Passive and Baseline only observe. **Standard is the active profile**: ZAP sends attack payloads after spidering. The server allows it only when the target is a loopback copy (127.0.0.1, localhost or ::1) *and* the scope allows "Active scanning (local lab copy only)". A hosted site can never get an active scan. ZAP never submits POST forms in any profile.

**Signed-in scans.** On a target's page, **Signed-in scans** stores a test-account session (for example the `Cookie` header after signing in with a test account). The value is encrypted with AES-256-GCM using `AIVERA_SECRET_KEY` (created in `server/.env` on first use), is never returned by the API, and is never logged. A run marked "Scan as the test account" sends it on every request and skips logout links. The scope must allow "Authenticated testing with provided test accounts". Use a test account only, never a real person's.

**Scan worker and egress rules.** Each tool runs in a separate Node process (`server/src/scanWorker.ts`) that gets no database URL, AI keys, audit key or credential key, and can only hand its output back to the API process, which re-checks scope before storing anything. Before a tool runs, the worker checks that the host is on `AIVERA_ALLOWED_SCAN_HOSTS` and that an approved host *name* resolves only to public addresses, so DNS can't redirect a scan to this machine, the local network or a cloud metadata address. This is process isolation, not a network sandbox: the operating system does not stop the worker from opening other connections. For network-level isolation, run the worker in a container or VM whose firewall only allows the approved hosts.
On hosted sites only the header and TLS inspector runs by default; Nmap and ZAP are blocked unless `AIVERA_SCAN_EGRESS_ISOLATED=true`; set it only after the worker actually has those OS-level network controls. The flag itself does not create a sandbox.

**Tamper-evident activity log.** Every activity entry is sealed into an HMAC-SHA256 hash chain (key `AIVERA_AUDIT_KEY` in `server/.env`), with an anchor file next to the database. **Activity → Log integrity** re-checks the chain and reports an edited, deleted or truncated entry. This is tamper evidence, not prevention: someone with both the database and `server/.env` could forge a new chain.

> Keep `node_modules` out of OneDrive sync (or move the project outside OneDrive). OneDrive file locks can
> corrupt installs (`ENOTEMPTY` errors).

---

## Tech stack

React 19 + TypeScript (strict) · Vite 7 · Tailwind CSS 4 · shadcn/ui-style components on Radix (`radix-ui`) ·
Lucide icons · React Router 7 · Recharts 3 · Zustand 5 (+ persist) · React Hook Form + Zod ·
TanStack Table 8 · date-fns 4 · Sonner · jsPDF + jspdf-autotable (client-side PDF) · Inter / JetBrains Mono (self-hosted via Fontsource).

---

## End-to-end demo script (three current roles)

1. Sign in as assessor@aivera.local (Security Tester). Open **Home** or **Websites**, then open an authorized website. For a new website, record written permission and its project; an administrator approves testing before a live scan.
2. Choose **Scan this website** for a practice scan in browser demo mode. In API mode, use an approved loopback lab and explicitly enable live scanning. **More options** opens the detailed scan settings.
3. Open **Findings** from the completed scan. Review evidence and confirm or reject each pending observation. The confirmation dialog records notes, reason and evidence review; AI text remains advisory.
4. Try **Scan website again** while findings are pending: the app sends you to that website's review queue. After all pending decisions, a new full scan or import becomes available.
5. Confirm one finding. A fix task is created. Sign in as developer@aivera.local (Website Owner), open **My work**, start the fix, then choose **Ready for retest** and record what changed and where the tester can check it.
6. Return as the tester. Open the fix in **My work** or **Fixes**, check the original issue, and record **Still there** or **Issue is gone**. API mode may show a narrow automatic recheck suggestion and evidence; the tester makes the final decision. A full website scan is not required for this retest.
7. Sign in as admin@aivera.local (Administrator). Approve closing a fix only after a passed retest. Critical and high confirmed findings also require a separate sign-off.
8. As the tester, open **Reports ? New report**. Choose the project and report type; websites, period and summary are filled in. Pending findings in that project are flagged and excluded from confirmed results. A report can state that no vulnerabilities were confirmed after review. Download the PDF from the report page.
9. Submit the report for approval. As the administrator, review and approve it. The author cannot approve their own report.

The API workflow can be checked without touching a real target with npm run test:e2e: it uses a disposable SQLite database and a loopback lab site.

---

## Modules & routes

| Area | Routes |
|---|---|
| Auth (demo) | `/login` |
| Overview and assigned work | `/dashboard`, `/my-work`, `/analytics` |
| Projects | `/projects`, `/projects/new`, `/projects/:projectId`, `/projects/:projectId/edit` |
| Targets & scope | `/targets`, `/targets/new`, `/targets/:targetId`, `/targets/:targetId/edit` |
| Discovery | `/targets?view=discovery` (`/reconnaissance` redirects here) |
| Scan Center | `/scans`, `/scans/new`, `/scans/:scanId` |
| Vulnerability Assessment | `/assessments`, `/assessments/:categoryId` (8 categories, 6 emphasised) |
| AI Security Analyst | `/ai-analyst` (6 modes) |
| Findings & Evidence | `/findings`, `/findings/:findingId` |
| Risk priority | `/findings?view=risks` (`/risks` redirects here) |
| Remediation | `/remediation` (board, list, insights, timeline) |
| Reports | `/reports`, `/reports?new=1`, `/reports/:reportId` (`/reports/new` redirects to the create dialog) |
| Activity Logs | `/activity` |
| System | `/users`, `/integrations`, `/settings` |

---

## Architecture

```
src/
  app/            App shell providers + router (route-level code splitting)
  components/
    ui/           shadcn-style primitives (Button, Dialog, Select, Tabs, Sheet, Table…)
    layout/       AppShell, Sidebar, Header, Breadcrumbs, GlobalSearch (Ctrl+K), PageHeader
    shared/       DataTable (TanStack), filters, ConfirmDialog, Empty/Error/Loading states
    security/     Severity/Status/Tool/Origin/Scope badges, EvidenceViewer, VerificationDialog,
                  RiskMatrix, ScanProgress, AIAnalysisPanel
    forms/        ProjectForm, TargetForm, ScopeEditor, ScanWizard, RemediationForm, ReportWizard
    charts/       Recharts wrappers with accessible text summaries
    dashboard/    StatCard, RecentActivity, VerificationQueue, FindingRow
    reports/      ReportDocument (print-friendly preview)
  features/       metrics (all chart numbers derive from state), simulation engine, report model
  services/       Service layer (demo adapter) + api/contracts.ts (future REST surface) + ai/aiService.ts
  stores/         dataStore (single source of truth, persisted + versioned), session/UI stores
  data/           Synthetic seed dataset + finding templates (with predefined sample AI analyses)
  lib/            constants, risk model, permissions, formatting, CSV, PDF
  types/          Domain model (User, Project, Target, TargetScope, Scan, Finding, Evidence, AIAnalysis, …)
```

- **One source of truth:** every entity lives once in `useDataStore`, referenced by ID. Dashboards, analytics and
  reports are *derived* (see `src/features/metrics.ts`, `src/features/reports/reportModel.ts`).
- **Persistence:** `localStorage` key `aegis-demo-state`, versioned by `SEED_VERSION`, a version bump re-seeds.
- **Seed data:** fixed dates and IDs (no randomness on reload). Hostnames use `.example` / `.test` / `localhost`;
  IPs use documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
- **Provenance everywhere:** every scan, finding, evidence item and recon record carries `dataOrigin`
  (`synthetic` · `imported` sample · `SIMULATED` · `user_created` · `real` reserved for the backend) and shows a badge.

---

## What actually works (frontend, persisted in the browser)

Create/edit/archive/restore projects · register/edit targets with validated scope · edit scope in a dialog ·
record authorization · import labelled sample recon data · 6-step scan wizard · in-browser **SIMULATED** scans
with live progress, cancel, and resume after reload · guided category checklists (automated vs manual) ·
findings table with search, multi-filter, sort, pagination, row selection, bulk assign, CSV export · quick-view drawer ·
evidence review toggles and sensitive-value masking · human verification workflow with audit history ·
sample AI analyses (6 modes) with history, copy, send-to-verification-queue · automatic risk record on confirmation ·
editable 5×5 risk matrix/register · remediation tasks with retest + manual approval workflow and timeline ·
analytics with date-range & project filters · report creation dialog, print view and **real PDF export** ·
activity log with filters and CSV export · notifications · user/role management with role-based navigation ·
settings (theme dark/light/system, density, page size, notifications, safeguards, defaults) · global search · reset demo data.

### Added in phase 2

- **Tool output import** (Scan Center, Reconnaissance, Target detail → *Import tool output*): parses **Nmap XML** and
  **OWASP ZAP JSON** reports in the browser for one authorized target. Out-of-scope hosts, URLs, excluded paths and
  non-permitted categories are skipped and listed in a preview before import. Creates an *Imported* scan with raw output,
  hosts/ports/endpoints, and findings (ZAP alerts; exposed DB/admin services from Nmap) as **Pending Verification**.
  A *Load synthetic sample* button provides fictional reports for demos. In API mode, the separate automated assessment path can launch Nmap and a containerized ZAP passive run.
- **Manual findings**: *Record manual finding* (Findings page) and *Record finding* on checklist items
  (Vulnerability Assessment). Requires evidence; links the finding code back to the checklist item and marks it failed.
- **Manual evidence notes** on any finding (Evidence tab → *Add evidence note*).
- **Remediation task editing** (title, description, recommendation, owner, priority, due date, retest requirement).
  Status still changes only through the workflow actions.
- **Settings that now take effect**: date format and timezone apply to every displayed date (calendar dates don't shift);
  overdue remediation tasks raise one notification each when "Remediation due dates" is on; the idle lock signs out of the
  demo persona after inactivity (Off / 5 to 60 min).
- The demo AI adapter states plainly when no sample exists (imported/manual findings) and only echoes recorded fields.

### Implementation status

| Module | Status |
|---|---|
| App shell, navigation, search, notifications, themes, demo login/roles | Complete (frontend) |
| Dashboard, Security Analytics | Complete, all numbers derived from state |
| Projects, Targets & Scope | Complete |
| Reconnaissance | Complete, sample bundles + Nmap XML import |
| Scan Center | Simulation and file import; API mode has an opt-in runner (Nmap, ZAP passive or local-only active, HTTP/TLS inspector, optional signed-in session) in a separate worker process |
| Vulnerability Assessment | Complete, guided checklists, manual findings |
| Findings & Evidence, Verification | Complete, incl. manual evidence |
| AI Security Analyst | Demo samples in browser mode; server-side Gemini when configured |
| Risk, Remediation | Complete |
| Reports (preview, print, PDF) | Complete; provenance notice and watermark depend on selected data |
| Activity, Users, Integrations, Settings | Complete (integrations honestly show Not Connected) |
| Backend, real auth, LLM gateway | Implemented in API mode; automated tool runner is opt-in; activity log is tamper-evident |

## Demo-only (clearly labelled in the UI)

- **Login & roles**: personas, client-side guards and permissions are UI demonstrations, not security.
- **Scans in demo mode**: "Run Demo Simulation" fabricates clearly labelled SIMULATED records. API mode has a separate opt-in passive assessment path.
- **Reconnaissance in demo mode**: sample bundles only. API mode has scope detection and an opt-in Nmap adapter.
- **AI in demo mode**: deterministic samples. API mode calls Gemini when configured.
- **Integrations**: the integration cards do not certify installed external tools; check the assessment prerequisites separately.
- **Activity log in demo mode**: stored in localStorage and not tamper-evident. API mode seals every entry into a verifiable hash chain.
- **Reports**: simulated and synthetic data are explicitly marked. Imported output retains a provenance warning.

The browser never launches tools or stores model secrets. API mode can contact an authorized target only through scope detection or an explicitly enabled automated assessment.

---

## Backend integration points

- `src/services/api/contracts.ts`: documented REST routes (`API_ROUTES`) and `DATA_MODE` switch (`VITE_DATA_MODE`).
- `src/services/index.ts`: typed services (`projectService`, `targetService`, `scanService`, `reconService`,
  `findingService`, `verificationService`, `analysisService`, `riskService`, `remediationService`, `reportService`,
  `userService`, `settingsService`). Swap each demo implementation for an API call with the same signature.
- `src/services/ai/aiService.ts`: `AIAdapter` interface for demo samples; API mode uses the server-side Gemini route.
- `scanService.startRealAssessment()`: queues the opt-in automated assessment through the API.
- `automationService`: saves or removes a target's encrypted test-account session (write-only).

The backend authenticates users, authorizes actions, and checks target scope before each tool. Each tool runs in a separate worker process without server secrets, after an egress check. For shared deployment, run that worker in a container or VM with a firewall that only allows approved hosts. Queued or interrupted scans resume after an API restart; this queue still assumes one API instance.

## Remaining work (next phases)

**Scheduled scans** (repeat a scan daily, weekly or monthly; skip and notify while findings still need review), network-level worker isolation (a container or VM with a firewall, beyond today's process isolation and egress checks), form-based login for signed-in scans (today a session is pasted in), more non-web adapters (for example DNS and mail configuration), a multi-instance durable queue, and server-side PDF storage. A disposable local lab end-to-end test and its evidence are in `docs/evidence/local-lab-2026-11-13/`; the final submission still needs instructor-approved target evidence, a completed PDF report, a deployed demonstration, and member-specific oral preparation.
