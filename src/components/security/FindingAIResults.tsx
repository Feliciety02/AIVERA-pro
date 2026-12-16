import { Link } from "react-router";
import { CodeBlock } from "@/components/shared/display";
import { ContentCard } from "@/components/shared/DetailLayout";
import { SeverityBadge } from "@/components/security/badges";
import { formatDateTime } from "@/lib/format";
import type { AIAnalysis, Evidence, Severity } from "@/types";

const MODE_LABEL: Record<AIAnalysis["mode"], string> = {
  scan_interpretation: "Scan interpretation",
  vulnerability_explanation: "Vulnerability explanation",
  risk_prioritization: "Risk prioritization",
  remediation: "Remediation",
  test_recommendations: "Test recommendations",
  assessment_summary: "Assessment summary",
};

function confidenceDetails(caveat: string): { confidence?: string; evidenceGaps?: string } {
  return {
    confidence: /model-stated confidence:\s*(low|medium|high)/i.exec(caveat)?.[1],
    evidenceGaps: /Evidence gaps noted:\s*(.+)$/i.exec(caveat)?.[1],
  };
}

function ResultList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  if (!items.length) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
      <List className={`${ordered ? "list-decimal" : "list-disc"} mt-2 space-y-1.5 pl-5 text-sm leading-relaxed marker:text-muted-foreground`}>
        {items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
      </List>
    </section>
  );
}

export function FindingAIResults({ analyses, evidence, reportedSeverity, state }: {
  analyses: AIAnalysis[];
  evidence: Evidence[];
  reportedSeverity: Severity;
  state: "idle" | "running" | "failed";
}) {
  if (!analyses.length && state === "idle") return null;
  const evidenceById = new Map(evidence.map((item) => [item.id, item]));

  return (
    <ContentCard title="AI analysis" count={analyses.length || undefined}>
      {state === "running" && <p role="status" className="text-sm text-muted-foreground">Generating analysis…</p>}
      {state === "failed" && !analyses.length && <p role="status" className="text-sm text-muted-foreground">Analysis unavailable.</p>}
      <div className="space-y-8">
        {analyses.map((analysis) => {
          const { confidence, evidenceGaps } = confidenceDetails(analysis.confidenceCaveat);
          return (
          <article key={analysis.id} className="space-y-5 border-b border-border pb-8 last:border-0 last:pb-0">
            <header className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold">{MODE_LABEL[analysis.mode]}</h3>
                <p className="text-xs text-muted-foreground">
                  {analysis.adapter === "api" ? analysis.model ?? "AI model" : "Demo sample"} · {formatDateTime(analysis.generatedAt)}
                </p>
              </div>
              {analysis.suggestedSeverity && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  Suggested severity <SeverityBadge severity={analysis.suggestedSeverity} />
                  {analysis.suggestedSeverity !== reportedSeverity && <span>(reported: {reportedSeverity})</span>}
                </div>
              )}
            </header>

            {analysis.interpretation && (
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assessment</h4>
                <p className="mt-1.5 text-sm leading-relaxed">{analysis.interpretation}</p>
              </section>
            )}
            <div className="grid gap-5 md:grid-cols-2">
              {analysis.explanation && (
                <section>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Explanation</h4>
                  <p className="mt-1.5 text-sm leading-relaxed">{analysis.explanation}</p>
                </section>
              )}
              {analysis.potentialImpact && (
                <section>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Potential impact</h4>
                  <p className="mt-1.5 text-sm leading-relaxed">{analysis.potentialImpact}</p>
                </section>
              )}
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <ResultList title="Reasoning" items={analysis.reasoning} />
              <ResultList title="Recommended actions" items={analysis.recommendations} ordered />
            </div>
            <ResultList title="Verification steps" items={analysis.verificationSteps} ordered />
            {(confidence || evidenceGaps) && (
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Confidence and evidence gaps</h4>
                {confidence && <p className="mt-1.5 text-sm leading-relaxed">Model confidence: {confidence}</p>}
                {evidenceGaps && <p className="mt-1.5 text-sm leading-relaxed">Evidence gaps: {evidenceGaps}</p>}
              </section>
            )}
            {analysis.evidenceRefs.length > 0 && (
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Evidence used</h4>
                <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                  {analysis.evidenceRefs.map((id) => (
                    <li key={id}>
                      <Link className="rounded-md border border-border px-2 py-1 hover:text-primary" to={`#${id}`}>
                        {evidenceById.get(id)?.title.replace(/\s*\[SIMULATED\]$/, "") ?? id}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {analysis.sentContext && (
              <details className="text-xs">
                <summary className="cursor-pointer font-medium">Input sent to AI · {analysis.redactionCount ?? 0} values redacted</summary>
                <CodeBlock className="mt-2 max-h-72">{analysis.sentContext}</CodeBlock>
              </details>
            )}
          </article>
          );
        })}
      </div>
    </ContentCard>
  );
}
