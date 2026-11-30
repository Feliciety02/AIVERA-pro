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

These **80 unedited 1440 × 900 screenshots** are a historical tour captured in Microsoft Edge on **November 16, 2026**. They show an earlier five-role interface; the current app uses the three roles described below. They use **browser demo, synthetic data**; empty states reflect the seeded demo data. Select an image to open it at full size. The [capture archive](docs/screenshots/role-tour-2026-11-16/README.md) lists routes, capture details, and file hashes.

### Public pages

Visitors can explore AIVERA and reach the account entry points.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/public-01-landing-page.png"><img src="docs/screenshots/role-tour-2026-11-16/public-01-landing-page.png" width="510" alt="Public — Landing page screen in AIVERA"></a><br><strong>1 · Landing page</strong><br><sub>Platform introduction</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/public-02-sign-in.png"><img src="docs/screenshots/role-tour-2026-11-16/public-02-sign-in.png" width="510" alt="Public — Sign in screen in AIVERA"></a><br><strong>2 · Sign in</strong><br><sub>Account access</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/public-03-create-account.png"><img src="docs/screenshots/role-tour-2026-11-16/public-03-create-account.png" width="510" alt="Public — Create account screen in AIVERA"></a><br><strong>3 · Create account</strong><br><sub>New account request</sub></td>
  </tr>
</table>

### Administrator

Administrators oversee access, projects, assessments, settings, and reports.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-01-dashboard.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-01-dashboard.png" width="510" alt="Administrator — Dashboard screen in AIVERA"></a><br><strong>1 · Dashboard</strong><br><sub>Platform overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-02-my-work.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-02-my-work.png" width="510" alt="Administrator — My work screen in AIVERA"></a><br><strong>2 · My work</strong><br><sub>Work and activity overview</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-03-security-analytics.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-03-security-analytics.png" width="510" alt="Administrator — Security Analytics screen in AIVERA"></a><br><strong>3 · Security Analytics</strong><br><sub>Assessment trends and metrics</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-04-projects.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-04-projects.png" width="510" alt="Administrator — Projects screen in AIVERA"></a><br><strong>4 · Projects</strong><br><sub>Assessment projects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-05-target-management.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-05-target-management.png" width="510" alt="Administrator — Target Management screen in AIVERA"></a><br><strong>5 · Target Management</strong><br><sub>Authorized targets and scope</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-06-reconnaissance.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-06-reconnaissance.png" width="510" alt="Administrator — Reconnaissance screen in AIVERA"></a><br><strong>6 · Reconnaissance</strong><br><sub>Hosts, services, and endpoints</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-07-scan-center.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-07-scan-center.png" width="510" alt="Administrator — Scan Center screen in AIVERA"></a><br><strong>7 · Scan Center</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-08-vulnerability-assessment.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-08-vulnerability-assessment.png" width="510" alt="Administrator — Vulnerability Assessment screen in AIVERA"></a><br><strong>8 · Vulnerability Assessment</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-09-ai-security-analyst.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-09-ai-security-analyst.png" width="510" alt="Administrator — AI Security Analyst screen in AIVERA"></a><br><strong>9 · AI Security Analyst</strong><br><sub>AI-assisted evidence review</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-10-findings-evidence.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-10-findings-evidence.png" width="510" alt="Administrator — Findings &amp; Evidence screen in AIVERA"></a><br><strong>10 · Findings &amp; Evidence</strong><br><sub>Findings and supporting proof</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-11-risk-management.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-11-risk-management.png" width="510" alt="Administrator — Risk Management screen in AIVERA"></a><br><strong>11 · Risk Management</strong><br><sub>Risk register and priorities</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-12-remediation-tracking.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-12-remediation-tracking.png" width="510" alt="Administrator — Remediation Tracking screen in AIVERA"></a><br><strong>12 · Remediation Tracking</strong><br><sub>Fixes and retest progress</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-13-reports.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-13-reports.png" width="510" alt="Administrator — Reports screen in AIVERA"></a><br><strong>13 · Reports</strong><br><sub>Assessment reports</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-14-activity-logs.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-14-activity-logs.png" width="510" alt="Administrator — Activity Logs screen in AIVERA"></a><br><strong>14 · Activity Logs</strong><br><sub>Recorded activity</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-15-user-management.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-15-user-management.png" width="510" alt="Administrator — User Management screen in AIVERA"></a><br><strong>15 · User Management</strong><br><sub>Accounts and roles</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-16-integrations.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-16-integrations.png" width="510" alt="Administrator — Integrations screen in AIVERA"></a><br><strong>16 · Integrations</strong><br><sub>Tool connection status</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/administrator-17-settings.png"><img src="docs/screenshots/role-tour-2026-11-16/administrator-17-settings.png" width="510" alt="Administrator — Settings screen in AIVERA"></a><br><strong>17 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

### Security Lead

Leads coordinate reviews, approvals, and final reports.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-01-dashboard.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-01-dashboard.png" width="510" alt="Security Lead — Dashboard screen in AIVERA"></a><br><strong>1 · Dashboard</strong><br><sub>Review and approval overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-02-my-work.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-02-my-work.png" width="510" alt="Security Lead — My work screen in AIVERA"></a><br><strong>2 · My work</strong><br><sub>Work and activity overview</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-03-security-analytics.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-03-security-analytics.png" width="510" alt="Security Lead — Security Analytics screen in AIVERA"></a><br><strong>3 · Security Analytics</strong><br><sub>Assessment trends and metrics</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-04-projects.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-04-projects.png" width="510" alt="Security Lead — Projects screen in AIVERA"></a><br><strong>4 · Projects</strong><br><sub>Assessment projects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-05-target-management.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-05-target-management.png" width="510" alt="Security Lead — Target Management screen in AIVERA"></a><br><strong>5 · Target Management</strong><br><sub>Authorized targets and scope</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-06-reconnaissance.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-06-reconnaissance.png" width="510" alt="Security Lead — Reconnaissance screen in AIVERA"></a><br><strong>6 · Reconnaissance</strong><br><sub>Hosts, services, and endpoints</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-07-scan-center.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-07-scan-center.png" width="510" alt="Security Lead — Scan Center screen in AIVERA"></a><br><strong>7 · Scan Center</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-08-vulnerability-assessment.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-08-vulnerability-assessment.png" width="510" alt="Security Lead — Vulnerability Assessment screen in AIVERA"></a><br><strong>8 · Vulnerability Assessment</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-09-ai-security-analyst.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-09-ai-security-analyst.png" width="510" alt="Security Lead — AI Security Analyst screen in AIVERA"></a><br><strong>9 · AI Security Analyst</strong><br><sub>AI-assisted evidence review</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-10-findings-evidence.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-10-findings-evidence.png" width="510" alt="Security Lead — Findings &amp; Evidence screen in AIVERA"></a><br><strong>10 · Findings &amp; Evidence</strong><br><sub>Findings and supporting proof</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-11-risk-management.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-11-risk-management.png" width="510" alt="Security Lead — Risk Management screen in AIVERA"></a><br><strong>11 · Risk Management</strong><br><sub>Risk register and priorities</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-12-remediation-tracking.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-12-remediation-tracking.png" width="510" alt="Security Lead — Remediation Tracking screen in AIVERA"></a><br><strong>12 · Remediation Tracking</strong><br><sub>Fixes and retest progress</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-13-reports.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-13-reports.png" width="510" alt="Security Lead — Reports screen in AIVERA"></a><br><strong>13 · Reports</strong><br><sub>Assessment reports</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-14-activity-logs.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-14-activity-logs.png" width="510" alt="Security Lead — Activity Logs screen in AIVERA"></a><br><strong>14 · Activity Logs</strong><br><sub>Recorded activity</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-15-integrations.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-15-integrations.png" width="510" alt="Security Lead — Integrations screen in AIVERA"></a><br><strong>15 · Integrations</strong><br><sub>Tool connection status</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/lead-16-settings.png"><img src="docs/screenshots/role-tour-2026-11-16/lead-16-settings.png" width="510" alt="Security Lead — Settings screen in AIVERA"></a><br><strong>16 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

### Security Assessor

Assessors run authorized tests and verify findings against evidence.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-01-dashboard.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-01-dashboard.png" width="510" alt="Security Assessor — Dashboard screen in AIVERA"></a><br><strong>1 · Dashboard</strong><br><sub>Assessment overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-02-my-work.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-02-my-work.png" width="510" alt="Security Assessor — My work screen in AIVERA"></a><br><strong>2 · My work</strong><br><sub>Work and activity overview</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-03-security-analytics.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-03-security-analytics.png" width="510" alt="Security Assessor — Security Analytics screen in AIVERA"></a><br><strong>3 · Security Analytics</strong><br><sub>Assessment trends and metrics</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-04-projects.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-04-projects.png" width="510" alt="Security Assessor — Projects screen in AIVERA"></a><br><strong>4 · Projects</strong><br><sub>Assessment projects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-05-target-management.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-05-target-management.png" width="510" alt="Security Assessor — Target Management screen in AIVERA"></a><br><strong>5 · Target Management</strong><br><sub>Authorized targets and scope</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-06-reconnaissance.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-06-reconnaissance.png" width="510" alt="Security Assessor — Reconnaissance screen in AIVERA"></a><br><strong>6 · Reconnaissance</strong><br><sub>Hosts, services, and endpoints</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-07-scan-center.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-07-scan-center.png" width="510" alt="Security Assessor — Scan Center screen in AIVERA"></a><br><strong>7 · Scan Center</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-08-vulnerability-assessment.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-08-vulnerability-assessment.png" width="510" alt="Security Assessor — Vulnerability Assessment screen in AIVERA"></a><br><strong>8 · Vulnerability Assessment</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-09-ai-security-analyst.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-09-ai-security-analyst.png" width="510" alt="Security Assessor — AI Security Analyst screen in AIVERA"></a><br><strong>9 · AI Security Analyst</strong><br><sub>AI-assisted evidence review</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-10-findings-evidence.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-10-findings-evidence.png" width="510" alt="Security Assessor — Findings &amp; Evidence screen in AIVERA"></a><br><strong>10 · Findings &amp; Evidence</strong><br><sub>Findings and supporting proof</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-11-risk-management.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-11-risk-management.png" width="510" alt="Security Assessor — Risk Management screen in AIVERA"></a><br><strong>11 · Risk Management</strong><br><sub>Risk register and priorities</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-12-remediation-tracking.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-12-remediation-tracking.png" width="510" alt="Security Assessor — Remediation Tracking screen in AIVERA"></a><br><strong>12 · Remediation Tracking</strong><br><sub>Fixes and retest progress</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-13-reports.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-13-reports.png" width="510" alt="Security Assessor — Reports screen in AIVERA"></a><br><strong>13 · Reports</strong><br><sub>Assessment reports</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-14-activity-logs.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-14-activity-logs.png" width="510" alt="Security Assessor — Activity Logs screen in AIVERA"></a><br><strong>14 · Activity Logs</strong><br><sub>Recorded activity</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-15-integrations.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-15-integrations.png" width="510" alt="Security Assessor — Integrations screen in AIVERA"></a><br><strong>15 · Integrations</strong><br><sub>Tool connection status</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/assessor-16-settings.png"><img src="docs/screenshots/role-tour-2026-11-16/assessor-16-settings.png" width="510" alt="Security Assessor — Settings screen in AIVERA"></a><br><strong>16 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

### Remediation Owner

Fix owners track assigned work and request retests.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-01-dashboard.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-01-dashboard.png" width="510" alt="Remediation Owner — Dashboard screen in AIVERA"></a><br><strong>1 · Dashboard</strong><br><sub>Assigned fixes overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-02-my-work.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-02-my-work.png" width="510" alt="Remediation Owner — My work screen in AIVERA"></a><br><strong>2 · My work</strong><br><sub>Work and activity overview</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-03-security-analytics.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-03-security-analytics.png" width="510" alt="Remediation Owner — Security Analytics screen in AIVERA"></a><br><strong>3 · Security Analytics</strong><br><sub>Assessment trends and metrics</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-04-projects.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-04-projects.png" width="510" alt="Remediation Owner — Projects screen in AIVERA"></a><br><strong>4 · Projects</strong><br><sub>Assessment projects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-05-target-management.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-05-target-management.png" width="510" alt="Remediation Owner — Target Management screen in AIVERA"></a><br><strong>5 · Target Management</strong><br><sub>Authorized targets and scope</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-06-reconnaissance.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-06-reconnaissance.png" width="510" alt="Remediation Owner — Reconnaissance screen in AIVERA"></a><br><strong>6 · Reconnaissance</strong><br><sub>Hosts, services, and endpoints</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-07-scan-center.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-07-scan-center.png" width="510" alt="Remediation Owner — Scan Center screen in AIVERA"></a><br><strong>7 · Scan Center</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-08-vulnerability-assessment.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-08-vulnerability-assessment.png" width="510" alt="Remediation Owner — Vulnerability Assessment screen in AIVERA"></a><br><strong>8 · Vulnerability Assessment</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-09-findings-evidence.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-09-findings-evidence.png" width="510" alt="Remediation Owner — Findings &amp; Evidence screen in AIVERA"></a><br><strong>9 · Findings &amp; Evidence</strong><br><sub>Findings and supporting proof</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-10-risk-management.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-10-risk-management.png" width="510" alt="Remediation Owner — Risk Management screen in AIVERA"></a><br><strong>10 · Risk Management</strong><br><sub>Risk register and priorities</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-11-remediation-tracking.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-11-remediation-tracking.png" width="510" alt="Remediation Owner — Remediation Tracking screen in AIVERA"></a><br><strong>11 · Remediation Tracking</strong><br><sub>Fixes and retest progress</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-12-reports.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-12-reports.png" width="510" alt="Remediation Owner — Reports screen in AIVERA"></a><br><strong>12 · Reports</strong><br><sub>Assessment reports</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-13-integrations.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-13-integrations.png" width="510" alt="Remediation Owner — Integrations screen in AIVERA"></a><br><strong>13 · Integrations</strong><br><sub>Tool connection status</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/remediation-owner-14-settings.png"><img src="docs/screenshots/role-tour-2026-11-16/remediation-owner-14-settings.png" width="510" alt="Remediation Owner — Settings screen in AIVERA"></a><br><strong>14 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

### Viewer

Viewers follow project status and read available results.

<table>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-01-dashboard.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-01-dashboard.png" width="510" alt="Viewer — Dashboard screen in AIVERA"></a><br><strong>1 · Dashboard</strong><br><sub>Read-only project overview</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-02-my-work.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-02-my-work.png" width="510" alt="Viewer — My work screen in AIVERA"></a><br><strong>2 · My work</strong><br><sub>Work and activity overview</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-03-security-analytics.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-03-security-analytics.png" width="510" alt="Viewer — Security Analytics screen in AIVERA"></a><br><strong>3 · Security Analytics</strong><br><sub>Assessment trends and metrics</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-04-projects.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-04-projects.png" width="510" alt="Viewer — Projects screen in AIVERA"></a><br><strong>4 · Projects</strong><br><sub>Assessment projects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-05-target-management.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-05-target-management.png" width="510" alt="Viewer — Target Management screen in AIVERA"></a><br><strong>5 · Target Management</strong><br><sub>Authorized targets and scope</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-06-reconnaissance.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-06-reconnaissance.png" width="510" alt="Viewer — Reconnaissance screen in AIVERA"></a><br><strong>6 · Reconnaissance</strong><br><sub>Hosts, services, and endpoints</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-07-scan-center.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-07-scan-center.png" width="510" alt="Viewer — Scan Center screen in AIVERA"></a><br><strong>7 · Scan Center</strong><br><sub>Scan status and history</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-08-vulnerability-assessment.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-08-vulnerability-assessment.png" width="510" alt="Viewer — Vulnerability Assessment screen in AIVERA"></a><br><strong>8 · Vulnerability Assessment</strong><br><sub>Guided security checks</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-09-findings-evidence.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-09-findings-evidence.png" width="510" alt="Viewer — Findings &amp; Evidence screen in AIVERA"></a><br><strong>9 · Findings &amp; Evidence</strong><br><sub>Findings and supporting proof</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-10-risk-management.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-10-risk-management.png" width="510" alt="Viewer — Risk Management screen in AIVERA"></a><br><strong>10 · Risk Management</strong><br><sub>Risk register and priorities</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-11-remediation-tracking.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-11-remediation-tracking.png" width="510" alt="Viewer — Remediation Tracking screen in AIVERA"></a><br><strong>11 · Remediation Tracking</strong><br><sub>Fixes and retest progress</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-12-reports.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-12-reports.png" width="510" alt="Viewer — Reports screen in AIVERA"></a><br><strong>12 · Reports</strong><br><sub>Assessment reports</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-13-integrations.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-13-integrations.png" width="510" alt="Viewer — Integrations screen in AIVERA"></a><br><strong>13 · Integrations</strong><br><sub>Tool connection status</sub></td>
    <td align="center" width="50%"><a href="docs/screenshots/role-tour-2026-11-16/viewer-14-settings.png"><img src="docs/screenshots/role-tour-2026-11-16/viewer-14-settings.png" width="510" alt="Viewer — Settings screen in AIVERA"></a><br><strong>14 · Settings</strong><br><sub>App preferences</sub></td>
  </tr>
</table>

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
| `npm run test:scan-scope` | Test scan scope and safety rules |
| `npm run test:e2e` | Test the persisted workflow |
| `npm run build:api` | Build the API-mode frontend |

## Explore the repository

| Area | Start here | What you will find |
| --- | --- | --- |
| App routes | [src/app/router.tsx](src/app/router.tsx) | Public and role-aware pages |
| UI screens | [src/pages/](src/pages/) | Projects, scans, findings, remediation, and reports |
| Demo state | [src/stores/](src/stores/) | Synthetic data and browser persistence |
| API | [server/src/routes/](server/src/routes/) | Authentication, workflow, and assessment endpoints |
| Database | [server/prisma/](server/prisma/) | Prisma schema and migrations |
| Screenshots | [capture archive](docs/screenshots/role-tour-2026-11-16/README.md) | Every image shown above |
| Setup | [docs/SETUP.md](docs/SETUP.md) | Configuration and operating guide |
| Design | [docs/System-Design.md](docs/System-Design.md) | Architecture and finding lifecycle |
| Detailed notes | [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) | Module status, demo walk-through, and implementation limits |
