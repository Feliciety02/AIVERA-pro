import { Link, useSearchParams } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { ArrowRight, Check, FileText, Globe, ScanLine, ShieldAlert, Wrench, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDataStore } from "@/stores/dataStore";
import { cn } from "@/lib/utils";
import { QuickScanCard } from "@/components/security/QuickScanCard";
import { IS_API } from "@/services";
import { nextActionForWebsite } from "@/features/nextStep";
import type { Target } from "@/types";

interface Step {
  key: string;
  label: string;
  icon: LucideIcon;
  done: boolean;
  /** What the user should do now, in plain words, and where the button goes. */
  title: string;
  body: string;
  action: { label: string; to: string };
}

/**
 * "What to do next": shows where the assessment stands and one button for the next step.
 * Practice results count too, so the steps agree with the numbers on Home.
 */
export function NextStepCard({ scanTarget }: { scanTarget?: Target }) {
  const { targets, scans, findings, remediation, reports } = useDataStore(
    useShallow((s) => ({ targets: s.targets, scans: s.scans, findings: s.findings, remediation: s.remediation, reports: s.reports })),
  );

  const [params, setParams] = useSearchParams();
  const selectedTargetId = params.get("target") ?? scanTarget?.id ?? "";
  const setSelectedTargetId = (id: string) => { const next = new URLSearchParams(params); next.set("target", id); setParams(next, { replace: true }); };
  const anyTarget = targets.find((t) => t.id === selectedTargetId) ?? scanTarget ?? targets[0];
  const next = nextActionForWebsite(anyTarget, scans, findings, remediation, reports, IS_API);
  const order = ["website", "scan", "review", "fix", "report"];
  const current = next.key === "complete" ? -1 : order.indexOf(next.key);
  const steps: Step[] = [
    { key: "website", label: "Add website", icon: Globe },
    { key: "scan", label: "Scan", icon: ScanLine },
    { key: "review", label: "Review findings", icon: ShieldAlert },
    { key: "fix", label: "Plan fixes", icon: Wrench },
    { key: "report", label: "Report", icon: FileText },
  ].map((step, index) => ({ ...step, done: current === -1 || index < current, title: next.title, body: next.body, action: { label: next.label, to: next.to } }));
  const step = current === -1 ? null : steps[current]!;
  const ready = anyTarget?.authorizationStatus === "authorized" && anyTarget.authorizationConfirmed && anyTarget.projectId ? anyTarget : undefined;
  const activeScan = scans.some((scan) => scan.targetId === anyTarget?.id && ["queued", "running", "paused"].includes(scan.status));

  return (
    <section data-tour="next-step" aria-label="What to do next" className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/[0.07] to-transparent p-5">
      {targets.length > 1 && <div className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="next-step-target" className="text-xs font-medium text-muted-foreground">Website</label>
        <Select value={anyTarget?.id ?? ""} onValueChange={setSelectedTargetId}>
          <SelectTrigger id="next-step-target" className="w-full sm:w-72"><SelectValue placeholder="Choose a website" /></SelectTrigger>
          <SelectContent>{targets.map((target) => <SelectItem key={target.id} value={target.id}>{target.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>}
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs" aria-label="Assessment progress">
        {steps.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border text-[11px] font-medium",
                s.done ? "border-success bg-success text-success-foreground" : i === current ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground",
              )}
              aria-hidden
            >
              {s.done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={cn(i === current ? "font-medium text-foreground" : "text-muted-foreground", s.done && "text-foreground/70")}>
              {s.label}
              <span className="sr-only">{s.done ? " (done)" : i === current ? " (current step)" : " (not yet)"}</span>
            </span>
            {i < steps.length - 1 && <span className="mx-1 hidden h-px w-6 bg-border sm:block" aria-hidden />}
          </li>
        ))}
      </ol>

      {step?.key === "scan" && ready && !activeScan ? (
        // The scan step is the one-click scan itself, so it isn't shown twice.
        <div className="mt-4">
          <QuickScanCard target={ready} showTargetName embedded eyebrow={`Next step · ${current + 1} of ${steps.length}`} />
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
            {step ? <step.icon className="size-5" aria-hidden /> : <Check className="size-5" aria-hidden />}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-primary">{step ? `Next step · ${current + 1} of ${steps.length}` : "Report created"}</p>
            <h2 className="mt-0.5 text-lg font-semibold tracking-tight">{next.title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {next.body}
            </p>
          </div>
        </div>
        <Button asChild className="rounded-full">
          <Link to={next.to}>
            {next.label} <ArrowRight />
          </Link>
        </Button>
        </div>
      )}
    </section>
  );
}
