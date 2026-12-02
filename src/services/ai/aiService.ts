/**
 * AI analysis service.
 *
 * `AIAdapter` is the contract the UI depends on. In this phase the only
 * implementation is `demoAIAdapter`, which returns PREDEFINED SAMPLE analyses
 * keyed to the selected synthetic finding's template. It does not call any
 * language model and never invents evidence: it only references evidence IDs
 * that already exist in the store.
 *
 * A future `apiAIAdapter` will POST to the backend AI gateway (see
 * `src/services/api/contracts.ts`), where model keys and evidence redaction live.
 */
import type { AIAnalysis, AIMode, Evidence, ID, Project, Scan, ScanResult, VulnerabilityFinding } from "@/types";
import { TEMPLATE_BY_KEY } from "@/data/findingTemplates";
import { CATEGORY_BY_ID, SEVERITY_META, TOOL_META } from "@/lib/constants";
import { createId, delay } from "@/lib/utils";
import { nowISO } from "@/lib/format";

export interface AIAnalysisRequest {
  mode: AIMode;
  project: Project;
  scan?: Scan;
  scanResults?: ScanResult[];
  finding?: VulnerabilityFinding;
  evidence: Evidence[];
  /** Used only for assessment summaries. */
  projectFindings?: VulnerabilityFinding[];
  requestedBy: ID;
}

export interface AIAdapter {
  readonly kind: "demo" | "api";
  readonly label: string;
  analyze(req: AIAnalysisRequest): Promise<AIAnalysis>;
}

export const DEMO_CAVEAT =
  "Sample AI Analysis, Demo Mode. This text is a predefined sample linked to the synthetic finding; it was not produced by a language model. AI output is advisory only and must be verified by a human assessor before any decision.";

/** "1 finding", "3 findings": never "finding(s)". */
const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

/** "a, b and c". */
const listJoin = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

function base(req: AIAnalysisRequest, title: string): Omit<AIAnalysis, "interpretation" | "explanation" | "potentialImpact" | "recommendations" | "verificationSteps" | "reasoning" | "suggestedSeverity"> {
  return {
    id: createId("ai"),
    mode: req.mode,
    projectId: req.project.id,
    targetId: req.finding?.targetId ?? req.scan?.targetId,
    scanId: req.scan?.id ?? req.finding?.scanId,
    findingId: req.finding?.id,
    title,
    evidenceRefs: req.evidence.map((e) => e.id),
    confidenceCaveat: DEMO_CAVEAT,
    status: "generated",
    generatedAt: nowISO(),
    generatedBy: req.requestedBy,
    adapter: "demo",
  };
}

function findingAnalysis(req: AIAnalysisRequest): AIAnalysis {
  const f = req.finding!;
  const t = TEMPLATE_BY_KEY[f.templateKey];
  const modeTitle: Record<AIMode, string> = {
    scan_interpretation: "Scan result interpretation",
    vulnerability_explanation: "Vulnerability explanation",
    risk_prioritization: "Risk prioritization",
    remediation: "Remediation recommendations",
    test_recommendations: "Security test recommendations",
    assessment_summary: "Assessment summary",
  };
  const title = `${modeTitle[req.mode]} · ${f.code}`;
  if (!t) {
    // Imported or manually recorded findings have no predefined sample. Be explicit
    // instead of fabricating content: only echo fields already on the record.
    const origin = f.templateKey.startsWith("import:") ? "imported tool report" : f.sourceTool === "manual" ? "assessor's manual record" : "finding record";
    return {
      ...base(req, title),
      interpretation: `No sample AI analysis exists for this finding in demo mode. The content below is copied from the ${origin}, not generated.`,
      explanation: f.description,
      potentialImpact: f.impact,
      recommendations: [f.remediation],
      verificationSteps: ["Review each attached evidence item.", "Reproduce the behaviour within the authorized scope before deciding.", "Record the outcome with a verification decision."],
      reasoning: [`Source: ${origin}.`, `${plural(req.evidence.length, "piece")} of evidence attached.`, "A real AI analysis requires the backend AI gateway (not part of this phase)."],
      suggestedSeverity: undefined,
    };
  }
  const s = t.sample;
  const evidenceNote = req.evidence.length ? `Referenced evidence: ${req.evidence.map((e) => e.title).join("; ")}.` : "No evidence items are attached to this finding yet.";
  switch (req.mode) {
    case "risk_prioritization":
      return { ...base(req, title), interpretation: s.priority, explanation: s.explanation, potentialImpact: t.impact, recommendations: [s.priority, ...s.remediation.slice(0, 2)], verificationSteps: s.verification, reasoning: [...s.reasoning, `Reported severity: ${SEVERITY_META[f.severity].label}; sample suggestion: ${SEVERITY_META[s.suggestedSeverity].label}.`], suggestedSeverity: s.suggestedSeverity };
    case "remediation":
      return { ...base(req, title), interpretation: `Remediation guidance for ${CATEGORY_BY_ID[f.category].name.toLowerCase()} weakness.`, explanation: t.remediation, potentialImpact: t.impact, recommendations: s.remediation, verificationSteps: s.verification, reasoning: s.reasoning, suggestedSeverity: s.suggestedSeverity };
    case "test_recommendations":
      return { ...base(req, title), interpretation: "Suggested manual tests to confirm or rule out this observation, within the approved scope.", explanation: s.explanation, potentialImpact: t.impact, recommendations: s.tests, verificationSteps: s.verification, reasoning: [evidenceNote, ...s.reasoning.slice(0, 2)], suggestedSeverity: s.suggestedSeverity };
    case "vulnerability_explanation":
    default:
      return { ...base(req, title), interpretation: s.interpretation, explanation: s.explanation, potentialImpact: t.impact, recommendations: s.remediation, verificationSteps: s.verification, reasoning: [evidenceNote, ...s.reasoning], suggestedSeverity: s.suggestedSeverity };
  }
}

function scanAnalysis(req: AIAnalysisRequest): AIAnalysis {
  const scan = req.scan!;
  const results = req.scanResults ?? [];
  const kind = scan.dataOrigin === "simulated" ? "practice scan" : scan.dataOrigin === "imported" ? "imported scan" : "scan";
  const found = (req.projectFindings ?? []).filter((f) => f.scanId === scan.id);
  const pending = found.filter((f) => f.verificationStatus === "pending" || f.verificationStatus === "needs_review");
  const top = [...pending].sort((a, b) => SEVERITY_META[b.severity].rank - SEVERITY_META[a.severity].rank)[0];
  const mix = (Object.keys(SEVERITY_META) as (keyof typeof SEVERITY_META)[])
    .sort((a, b) => SEVERITY_META[b].rank - SEVERITY_META[a].rank)
    .map((sev) => ({ sev, n: pending.filter((f) => f.severity === sev).length }))
    .filter((x) => x.n > 0)
    .map((x) => `${x.n} ${SEVERITY_META[x.sev].label.toLowerCase()}`);
  const interpretation = pending.length
    ? `This ${kind} produced ${plural(pending.length, "observation")} awaiting review${mix.length ? ` (${listJoin(mix)})` : ""}. Start with ${top!.title}; its reported severity is ${top!.severity}, but it is not confirmed until a tester checks the evidence.`
    : found.length
      ? `This ${kind} has ${plural(found.length, "recorded finding")} and none is awaiting review. Check the recorded decisions before using them in a report.`
      : `The completed checks saved no new findings. That is a useful result for the pages and tests covered, but it does not prove the whole website is secure.`;
  return {
    ...base(req, `Scan result interpretation, ${scan.code}`),
    interpretation,
    explanation: top ? `${top.title} is an observation from ${top.sourceTool === "manual" ? "a manual test" : TOOL_META[top.sourceTool].label}. The tester needs to check its evidence and reproduce it inside the approved scope.` : "The result describes only the checks that completed. Review their coverage before drawing wider conclusions.",
    potentialImpact: top ? `If confirmed, ${top.impact || "the impact depends on what the tester can verify."}` : "No confirmed impact follows from this scan result alone.",
    recommendations: top
      ? [`Review the evidence for ${top.code} first because it has the highest reported severity.`, `Confirm or reject ${top.code} before treating it as a vulnerability.`]
      : ["Review the recorded scan coverage before concluding that no further testing is needed."],
    verificationSteps: top ? [`Open ${top.code} from this scan and inspect its evidence.`, "Reproduce the observation within the approved scope, then record a verification decision."] : ["Check which tools and pages were covered by this scan."],
    reasoning: top ? [`${plural(pending.length, "observation")} still await a human decision.`, ...results.filter((r) => r.itemsFound > 0).slice(0, 2).map((r) => `${TOOL_META[r.tool].label} recorded ${plural(r.itemsFound, "item")}.`)] : [`${results.length} of ${scan.config.tools.length} selected checks returned output.`, "No new finding was saved by these checks."],
    suggestedSeverity: undefined,
  };
}

function summaryAnalysis(req: AIAnalysisRequest): AIAnalysis {
  const all = req.projectFindings ?? [];
  const confirmed = all.filter((f) => f.verificationStatus === "confirmed");
  const pending = all.filter((f) => f.verificationStatus === "pending" || f.verificationStatus === "needs_review");
  const bySev = (sev: string) => confirmed.filter((f) => f.severity === sev).length;
  const top = [...confirmed].sort((a, b) => SEVERITY_META[b.severity].rank - SEVERITY_META[a.severity].rank).slice(0, 3);
  return {
    ...base(req, `Assessment summary, ${req.project.code}`),
    interpretation: `Draft summary built from ${plural(confirmed.length, "confirmed finding")}. ${pending.length ? `${plural(pending.length, "result")} still ${pending.length === 1 ? "waits" : "wait"} for review and ${pending.length === 1 ? "is" : "are"} left out.` : "Nothing is waiting for review."}`,
    explanation: `The ${req.project.name} engagement (demonstration data) confirmed ${bySev("critical")} critical, ${bySev("high")} high, ${bySev("medium")} medium and ${bySev("low")} low severity issues. ${top.length ? `Most significant: ${top.map((f) => f.title).join("; ")}.` : "No confirmed issues yet."}`,
    potentialImpact: top[0]?.impact ?? "No confirmed impact yet.",
    recommendations: top.map((f) => `${f.code}: ${f.remediation}`),
    verificationSteps: ["Have the lead assessor review this draft before it is used in a report.", "Verify the counts against the Findings register."],
    reasoning: [`Counts are computed from findings with status "confirmed" only.`, `${pending.length} pending/needs-review items are not treated as vulnerabilities.`],
    suggestedSeverity: undefined,
  };
}

export const demoAIAdapter: AIAdapter = {
  kind: "demo",
  label: "Demo Adapter (predefined samples)",
  async analyze(req) {
    await delay(650); // emulate latency so loading states are visible
    if (req.mode === "assessment_summary") return summaryAnalysis(req);
    if (req.mode === "scan_interpretation" && req.scan && !req.finding) return scanAnalysis(req);
    if (!req.finding) throw new Error("Select a finding for this analysis mode.");
    return findingAnalysis(req);
  },
};

/** Placeholder for the future backend adapter. Intentionally not callable yet. */
export const apiAIAdapter: AIAdapter = {
  kind: "api",
  label: "Backend AI Gateway (not configured)",
  async analyze() {
    throw new Error("The AI backend is not available in this frontend-only phase.");
  },
};

export const aiService: AIAdapter = demoAIAdapter;
