# AIVERA Pro — Thesis-defense live demo script

**Length:** 8 minutes (6-minute core + 2-minute optional)
**Audience:** thesis examiners
**Emphasis:** (1) security workflow & safeguards, (2) AI-assisted assessment

---

## What this demo proves — and what it does not

Say these accurately; examiners will probe them.

| Claim to make | Do NOT claim |
| --- | --- |
| Role permissions and target scope are enforced by the server, not just the UI | That the app is "unhackable" |
| Every AI output is advisory; a person records each finding decision | That AI "finds" or "confirms" vulnerabilities |
| The activity log is tamper-evident (HMAC-SHA256 chain) | That it is tamper-proof |
| Scan workers are isolated at the process level | That the OS/network is sandboxed |
| The browser demo uses synthetic data; imported samples are labelled | That sample data is real scan output |
| Gemini runs server-side with redaction and schema validation | That free-tier Gemini keeps data private (it may not) |

> Free-tier Gemini may use inputs to improve Google's products. Use synthetic/test data only.

---

## Mode decision

| | Browser demo (`npm run dev:demo`) | API mode (`npm run dev:full` + `GEMINI_API_KEY`) — recommended |
| --- | --- | --- |
| Setup | None; persona picker, no password | Node 22, `server/.env`, `db:setup` |
| AI shown | Canned "sample answers", labelled | Real Gemini, redacted, schema-validated |
| Safeguards shown | UI role gating only | Server-enforced roles, scope, audit chain |
| Risk | AI claim not actually proven | A bad key or DB breaks the live demo |

**Recommendation:** API mode with Gemini, pre-staged, so the AI is real and the safeguards are server-side. Keep the browser demo and the 33 screenshots as fallback.

The seed is intentionally **empty** of scans, findings and reports, so all demo data must be created
(import the synthetic sample, then confirm findings) during prep.

---

## Accounts and routes cheat sheet

| Role | Email | Key routes |
| --- | --- | --- |
| Administrator | `admin@aivera.local` | `/targets`, `/users`, `/activity`, `/reports` |
| Security Tester | `assessor@aivera.local` | `/scans`, `/findings`, `/ai-analyst`, `/reports` |
| Website Owner | `developer@aivera.local` | `/dashboard`, `/remediation` (My fixes) |

Passwords in API mode = `SEED_DEMO_PASSWORD` from `server/.env`. Demo mode uses a persona picker (no password).

---

## Pre-demo checklist

### The day before (API mode)
1. `npm install`
2. `Copy-Item server/.env.example server/.env`
3. In `server/.env` set:
   - `SEED_DEMO_PASSWORD=<10+ chars>`
   - `GEMINI_API_KEY=<key>`
4. `npm run db:setup`
5. `npm run dev:full` → open http://localhost:5173
6. Sign in as **assessor@aivera.local**.
7. Websites → open **UMERCH3.0 (local)** → **Import tool output** → **Load synthetic sample** → import.
   - This creates pending findings, and includes one deliberately out-of-scope record to show scope filtering.
8. On the completed scan, request a **real AI explanation** once (imports do not auto-call AI).
9. Confirm all findings **except one** (leave one pending for the live human-verification moment).
10. Confirm one finding to auto-create a fix task for the Website Owner.
11. Sign in as **developer@aivera.local** and leave the fix at **not started**.
12. Bookmark `/activity` and a draft report in `/reports`.
13. Run `npm run db:backup` so you can restore if practice mutates state.

### 30 minutes before
- `npm run typecheck` and `npm run test:e2e` (optional confidence check).
- Re-open the pending finding and confirm it is still pending.
- Have the screenshot gallery open in a second tab as fallback:
  `docs/screenshots/role-tour-2026-12-02/`
- Hide bookmarks bar, enable Do Not Disturb, test screen share resolution (1440×900).

---

## Run sheet (8 minutes)

| Time | Role / screen | Action | Talking point |
| --- | --- | --- | --- |
| 0:00–0:45 | Landing `/` | Frame the problem | Scan output is noisy and nobody owns the fix. AIVERA runs scope → assess → verify → resolve. |
| 0:45–1:45 | Admin → Websites `/targets` | Show authorized target + scope | **Safeguard:** testing is blocked without recorded written authorization; excluded paths win; active scans only on a loopback copy. |
| 1:45–3:15 | Tester → Scans `/scans` | Open imported scan; show scope-filtered results | **Safeguard:** the out-of-scope record was dropped; every finding starts pending; scope is re-checked server-side. |
| 3:15–4:30 | Tester → Findings `/findings/:id` | **LIVE:** confirm one finding with evidence + reason | **AI + safeguard:** AI is advisory; a human records the decision; confirmation creates a fix task. |
| 4:30–5:30 | AI analyst `/ai-analyst?scan=...&mode=scan_interpretation` | Show real explanation + "Data sent to the AI model" | **AI:** redaction before sending, schema-validated output, never changes verification status. |
| 5:30–6:45 | Owner `/remediation` → Tester retest → Admin approve | **LIVE:** record change → retest → approve | **Safeguard:** segregation of duties; failed retest returns to owner; no self-approval; critical/high need admin sign-off. |
| 6:45–7:30 | Reports `/reports` + Activity `/activity` | Show verified-only report + run log integrity check | **Safeguard:** unverified findings excluded; HMAC chain reports edited/deleted/truncated entries. |
| 7:30–8:00 | Close | Architecture one-liner + honest limits | Gemini is advisory; process isolation is not a network sandbox; demo data is synthetic. |

### Optional (only if time remains)
- Show the import lock: try a new import while a finding is pending → the app sends you to the review queue.
- Show role gating: a Website Owner cannot confirm findings or approve their own fix.

---

## Detailed click path

### 1. Frame (0:00)
- Stay on `/`. One sentence: "AIVERA Pro is a three-role web security assessment platform: scope it, assess it, verify it, resolve it — with AI assisting but never deciding."

### 2. Authorization + scope (0:45)
- Sign in as **Administrator** → Websites (`/targets`) → open **UMERCH3.0 (local)**.
- Point at: authorization status/reference, in-scope host `127.0.0.1:8000`, allowed categories, restricted activities.
- Line: "Testing cannot start until authorization is recorded. Active scanning is only allowed on a loopback lab copy."

### 3. Import and scope filtering (1:45)
- Switch to **Security Tester** → Scans (`/scans`) → open the imported scan.
- Point at the result count and the dropped out-of-scope entry.
- Line: "Findings arrive as pending; nothing is trusted until a person reviews the evidence."

### 4. Human verification (3:15) — LIVE
- Findings (`/findings`) → open the pending finding.
- Open the confirmation dialog; record notes, reason and evidence review; confirm.
- Line: "The AI can suggest, but only this human decision changes the finding. Confirming creates a fix task."

### 5. AI explanation (4:30)
- Open AI analyst with `?scan=<scanId>&mode=scan_interpretation`.
- Show overall assessment, evidence-backed insights, prioritized actions, and the **Data sent to the AI model** panel.
- Line: "Secrets are redacted first, output is forced into a JSON schema, and the model name plus the exact redacted text are stored."

### 6. Remediation loop (5:30) — LIVE
- Sign in as **Website Owner** → My fixes (`/remediation`) → start fix → **Ready for retest** with what changed and where to check it.
- Sign in as **Security Tester** → open the fix → record **Issue is gone** (retest checks the original issue; no new full scan).
- Sign in as **Administrator** → approve closure.
- Line: "Nobody approves their own work; a failed retest returns the task to the owner."

### 7. Report + audit (6:45)
- Reports (`/reports`) → open/show the draft: verified-only results, pending findings excluded.
- Activity (`/activity`) → run **Log integrity** check → show "Log intact".
- Line: "The report only counts verified findings, and the activity log is sealed in an HMAC hash chain — tamper-evident, not tamper-proof."

### 8. Close (7:30)
- One architecture line: "React 19 + Vite frontend; Express + Prisma/SQLite API; Nmap, ZAP and Gemini adapters behind server-side scope checks."
- Limits: advisory AI, process isolation not a network sandbox, synthetic demo data.

---

## Likely examiner Q&A

**"Is the AI real or canned?"**
API mode calls Gemini server-side with redaction and a forced JSON schema. In browser demo the answers are labelled samples.

**"Can the AI create or confirm a finding?"**
No. It only produces advisory analyses; verification is a separate human route.

**"How is scope enforced?"**
The server re-checks role, authorization state, exact host, approved categories, scan profile, and pending-finding state before accepting a scan or import. Active scans require a loopback target.

**"Is the activity log tamper-proof?"**
No — tamper-evident. It is an HMAC-SHA256 chain with an anchor file; edits, deletions or truncation are detected.

**"Can a tester approve their own work?"**
No. Administrators sign off critical/high findings, fix closure and final reports; the author cannot approve their own report.

**"Did you test a real website?"**
Only an authorized loopback lab copy or synthetic imports, unless written permission is recorded.

---

## Failure recovery

| Problem | Fallback |
| --- | --- |
| Gemini key fails | Keep going; request explanation later. Show the stored sample-view screenshots and say the model call is optional. |
| Server/DB won't start | Switch to `npm run dev:demo` (browser demo) and the screenshot gallery. |
| State drifted during practice | Restore from `npm run db:backup`, or reset demo data in Settings. |
| A live action stalls | Narrate the safeguard and move to the next segment; do not debug in front of examiners. |
| Slow network / projector | Use the 1440×900 screenshots in `docs/screenshots/role-tour-2026-12-02/`. |

---

## After the demo

- Restore or reset the database (`npm run db:backup` / Settings → Reset demo data).
- Do not commit `server/.env` or the SQLite DB.
