# Security regression checklist

Run `npm run test:scan-scope`, `npm run test:e2e`, `npm run typecheck`, and `npm audit` before a release. The tests use a disposable SQLite database and a self-owned loopback website. This checklist selects relevant controls from [OWASP ASVS 5.0, V8 Authorization](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x17-V8-Authorization.md); it is not a claim that the whole application meets ASVS.

| Check | Expected result | Automated evidence |
|---|---|---|
| ASVS v5.0-8.2.1 and 8.3.1: server-side function permissions | A website owner cannot create projects, run scans, change users, or read the audit log. A tester cannot authorize a website or approve their own report. | `server/src/workflow.e2e.test.ts` exercises each route using authenticated API requests. |
| ASVS v5.0-8.2.2: project object access | An approved tester without project membership cannot see the project in `/bootstrap` or scan its website. | `server/src/workflow.e2e.test.ts` creates and approves an outside tester, then attempts both operations. |
| ASVS v5.0-8.2.3: protected authorization fields | Only an administrator can change a pending website to authorized, and scans cannot start while it remains pending. | `server/src/workflow.e2e.test.ts` calls the website update and scan routes directly. |
| Authorization changes and account status | A newly registered account cannot sign in until an administrator approves it; a website owner cannot approve it. | `server/src/workflow.e2e.test.ts` signs up and attempts both paths. |
| Sensitive account change | An administrator changing their own sign-in email must provide the current password; a tester cannot change another user's email. | `server/src/workflow.e2e.test.ts` exercises the denied and accepted requests. |
| Scan scope | Workers stay on exact approved hosts and paths; `/login/*` covers `/login` and its children but not `/login-other`; a starting page outside approved paths is refused. Nmap uses approved ports; active ZAP is limited to a local copy; hosted Nmap/ZAP requires isolated egress. | `server/src/automatedAssessment.test.ts`, `server/src/scanSafety.test.ts`, and the loopback end-to-end scan. |
| Scan result confidence | A missing finding suggests a possible fix only when a comparable run proves the original page or port was checked. Partial Nmap runs and ZAP reports lacking complete crawl coverage cannot make that suggestion. | `server/src/scanCoverage.test.ts` and the end-to-end rescan. |
| Session and request controls | Unknown login fails, repeated failures are throttled across an API restart, cross-origin writes fail, and a production response carries a Content Security Policy. | `server/src/workflow.e2e.test.ts`. |

The checklist covers representative high-risk paths, not every route or every ASVS requirement. Before exposing AIVERA to other devices, review the full authorization matrix, session and account recovery controls, HTTPS setup, and the production configuration against the complete standard.
