import { Link } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { ArrowRight, Check, FileText, Globe, ScanLine, ShieldAlert, Wrench, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import * as React from "react";
import { useDataStore } from "@/stores/dataStore";
import { cn } from "@/lib/utils";
import { QuickScanCard } from "@/components/security/QuickScanCard";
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

  const [selectedTargetId, setSelectedTargetId] = React.useState(scanTarget?.id ?? "");
  const anyTarget = targets.find((t) => t.id === selectedTargetId) ?? scanTarget ?? targets[0];
  const ready = anyTarget?.authorizationStatus === "authorized" && anyTarget.authorizationConfirmed && anyTarget.projectId ? anyTarget : undefined;
  const realScans = scans.filter((s) => s.targetId === anyTarget?.id && s.status === "completed");
  const realFindings = findings.filter((f) => f.targetId === anyTarget?.id);
  const toReview = realFindings.filter((f) => f.verificationStatus === "pending" || f.verificationStatus === "needs_review");
  const confirmed = realFindings.filter((f) => f.verificationStatus === "confirmed");
  const withoutFix = confirmed.filter((f) => !remediation.some((t) => t.findingId === f.id));
  const reviewDone = realScans.length > 0 && toReview.length === 0;
  const projectReports = reports.filter((r) => r.projectId === anyTarget?.projectId && !!anyTarget && r.targetIds.includes(anyTarget.id));
  const latestReport = [...projectReports].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  const steps: Step[] = [
    {
      key: "website",
      label: "Add website",
      icon: Globe,
      done: !!ready,
      title: anyTarget ? "Finish setting up your website" : "Add the website you'll test",
      body: anyTarget
        ? `${anyTarget.name} needs confirmed permission and a project before it can be scanned.`
        : "Paste its address and confirm you have the owner's permission. AIVERA works out what may be tested.",
      action: anyTarget ? { label: "Open the website", to: `/targets/${anyTarget.id}` } : { label: "Add a website", to: "/targets/new" },
    },
    {
      key: "scan",
      label: "Scan",
      icon: ScanLine,
      done: realScans.length > 0,
      title: `Scan ${ready?.name ?? "the website"}`,
      body: "One click runs the security tools inside the approved scope. It takes about two minutes, and AI explains the results.",
      action: { label: "Scan the website", to: ready ? `/targets/${ready.id}` : "/targets" },
    },
    {
      key: "review",
      label: "Review findings",
      icon: ShieldAlert,
      done: reviewDone,
      title: toReview.length ? `Review ${toReview.length} finding${toReview.length === 1 ? "" : "s"}` : "Wait for findings",
      body: toReview.length
        ? "Look at what the scan found and decide for each one: is it a real problem, or not? Only a person's decision counts."
        : "The scans haven't produced any findings yet. Run another scan, or record something you found by hand.",
      action: toReview.length ? { label: "Start reviewing", to: `/findings?target=${anyTarget?.id}&status=unverified` } : { label: "Open findings", to: anyTarget ? `/findings?target=${anyTarget.id}` : "/findings" },
    },
    {
      key: "fix",
      label: "Plan fixes",
      icon: Wrench,
      done: reviewDone && withoutFix.length === 0,
      title: `Plan fixes for ${withoutFix.length} confirmed problem${withoutFix.length === 1 ? "" : "s"}`,
      body: "Open each confirmed finding and create a fix task: who fixes it, by when, and how it will be retested.",
      action: { label: "See confirmed findings", to: anyTarget ? `/findings?target=${anyTarget.id}&status=confirmed` : "/findings?status=confirmed" },
    },
    {
      key: "report",
      label: "Report",
      icon: FileText,
      done: projectReports.length > 0,
      title: "Create the report",
      body: "Turn the confirmed findings, evidence and fixes into a PDF you can hand in or share with the owner.",
      action: { label: "Create the report", to: anyTarget?.projectId ? `/reports?new=1&project=${anyTarget.projectId}` : "/reports?new=1" },
    },
  ];

  const current = steps.findIndex((s) => !s.done);
  const step = current === -1 ? null : steps[current]!;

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

      {step?.key === "scan" && ready ? (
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
            <h2 className="mt-0.5 text-lg font-semibold tracking-tight">{step ? step.title : latestReport?.status === "final" ? "Report approved" : latestReport?.status === "in_review" ? "Report awaiting approval" : "Report draft created"}</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {step ? step.body : "Track open fixes and retests in My work. A report can be drafted while fixes continue."}
            </p>
          </div>
        </div>
        <Button asChild className="rounded-full">
          <Link to={step ? step.action.to : latestReport ? `/reports/${latestReport.id}` : "/reports"}>
            {step ? step.action.label : "Open report"} <ArrowRight />
          </Link>
        </Button>
        </div>
      )}
    </section>
  );
}
