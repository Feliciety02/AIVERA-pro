# AIVERA System Design and Assessment Workflow

## Architecture

```mermaid
flowchart LR
    Assessor --> UI[React assessment UI]
    UI --> API[Express API]
    API --> DB[(Prisma database)]
    API --> Job[Bounded assessment job]
    Job --> Nmap[Nmap adapter]
    Job --> ZAP[ZAP container adapter]
    Nmap --> Normalize[Scope checked normalization]
    ZAP --> Normalize
    Normalize --> DB
    DB --> AI[Redacted Gemini analysis]
    AI --> DB
    DB --> Verify[Human evidence review]
    Verify --> Report[Risk and PDF report]
```

The UI supplies one approved target and configuration. The API checks the user's role, the target's authorization state, the exact host, the approved categories, the chosen scan profile, and whether earlier findings still await review before accepting a job. Each adapter runs a bounded external tool with fixed arguments. The ZAP plan derives its context and URL patterns from the stored target scope. Outputs pass through the Nmap XML and ZAP JSON parsers and import normalization. Every resulting finding starts pending. Gemini's redacted analysis is advisory; only the verification route changes a finding to confirmed. The report model excludes unverified findings from its verified section and labels simulated or imported material by origin.

## Data model

The Prisma schema stores Projects, Targets and scope, Scans, ScanResults, Hosts, Ports, Endpoints, Findings, Evidence, Verifications, AIAnalyses, Risks, Remediation tasks, Reports, and ActivityLogs. IDs connect observations back to their scan and target. `dataOrigin` distinguishes simulated, imported, user-created, and live records. The final documentation should include an exported entity relationship diagram from `server/prisma/schema.prisma` and explain the key relations and indexes.

```mermaid
erDiagram
    PROJECT ||--o{ TARGET : contains
    TARGET ||--o{ SCAN : assessed_by
    SCAN ||--o{ SCAN_RESULT : produces
    SCAN ||--o{ FINDING : suggests
    FINDING ||--o{ EVIDENCE : supported_by
    FINDING ||--o{ VERIFICATION : reviewed_in
    FINDING ||--o| RISK : rated_as
    FINDING ||--o{ REMEDIATION : addressed_by
    PROJECT ||--o{ REPORT : summarized_in
    PROJECT ||--o{ AI_ANALYSIS : assisted_by
```

The diagram shows the logical relationships used by IDs in the application. The Prisma file is the authoritative physical schema; several references are stored as string IDs rather than declared database foreign keys, so the API must validate cross-record consistency.

## Finding lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: tool or assessor records observation
    Pending --> Confirmed: assessor reviews evidence and records reason
    Pending --> Rejected: assessor reviews evidence and records reason
    Pending --> NeedsReview: evidence is incomplete
    NeedsReview --> Confirmed: assessor verifies
    NeedsReview --> Rejected: assessor rejects
```

The current roles are **Administrator**, **Security Tester** and **Website Owner**. The administrator authorizes websites and approves sign-off, fix closure and final reports. The tester scans, reviews evidence, records finding decisions, retests the original issue and drafts reports. The website owner works assigned fixes and records what changed and where to check it. A fix moves from work to retest only after that handoff; an automatic recheck can suggest a result, but the tester records **Still there** or **Issue is gone**. A failed retest returns the task to the owner, while a passed retest awaits administrator approval. A fix retest checks the original issue and does not require a new full website scan. New full scans and imports wait until pending findings for that website have been reviewed. Reporting can proceed while fixes continue, and report creation warns about pending findings in the selected project.

## Adapter contract and extension

The automated web runner returns a tool identifier, raw output, and a parsed result. To support another system, add an adapter that declares its supported target type, required scope fields, bounded execution method, and parser into the common evidence model. Do not present a generic host or API as supported until its adapter has been tested. Current live adapters include Nmap TCP service discovery, ZAP web checks, and the HTTP and TLS inspector. DNS utilities provide discovery and demo paths rather than a live scan adapter.

## Methodology and safeguards

The assessment sequence follows planning and scope, discovery, scanning, AI interpretation, human verification, risk assessment, remediation, retest, approval, and reporting. Passive and baseline profiles observe the website; the standard profile sends active ZAP checks only to an approved loopback copy when the scope permits them. Excluded paths take precedence. Record tool versions and the exact scope snapshot in the final report. The scan worker checks approved hosts and resolved addresses; network-level isolation is still needed before enabling Nmap or ZAP against hosted sites.

## Verification and completion criteria

For a final demonstration, show an approved local target, one complete live scan, raw output from two tools, three honestly assessed categories, at least two real AI functions, evidence-linked human decisions, a report generated from verified findings, and each member's contribution. A build and type check establish code health but do not prove live scan behavior or the accuracy of security findings.
