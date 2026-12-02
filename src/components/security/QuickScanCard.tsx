import * as React from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { CircleAlert, FileCheck2, FlaskConical, Info, Loader2, ScanLine, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useDataStore } from "@/stores/dataStore";
import { IS_API, scanService, targetService } from "@/services";
import { formatRelative } from "@/lib/format";
import { hasActivity, missingScanActivities, standardScanActivities, toolPermitted, toolsNeedingIsolation, type LiveTool } from "@/features/scanPermissions";
import { awaitsReview } from "@/features/scanLifecycle";
import { workflowUrl } from "@/features/workflowContext";
import { useCurrentUser } from "@/hooks";
import { can } from "@/lib/permissions";
import type { Target } from "@/types";

const TOOL_NAME: Record<LiveTool, string> = { nmap: "Nmap", owasp_zap: "OWASP ZAP", http_inspector: "the header and TLS check" };

/**
 * One-click scan for non-technical users: safe defaults (Nmap + ZAP passive, baseline profile,
 * inside the approved scope), a confirmation, and a plain explanation when it isn't possible yet.
 */
export function QuickScanCard({ target, onEditScope, showTargetName, embedded, eyebrow }: { target: Target; onEditScope?: () => void; showTargetName?: boolean; /** Drawn inside another card (no own border). */ embedded?: boolean; eyebrow?: string }) {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const canRun = can(user?.role, "run_demo_scans");
  const [liveAvailable, setLiveAvailable] = React.useState(false);
  const [installed, setInstalled] = React.useState<string[] | null>(null);
  const [isolated, setIsolated] = React.useState(false);
  // What the scope will allow once the standard scan activities are added: AIVERA adds them itself
  // when the scan starts, instead of asking the user to tick boxes in the scope first.
  const toAdd = missingScanActivities(target.url, target.scope.allowedActivities);
  const leftOut = standardScanActivities(target.url).leftOut.filter((l) => !hasActivity(l.activity, target.scope.allowedActivities));
  const planned = [...target.scope.allowedActivities, ...toAdd];
  // Only tools the scope allows and the server has installed. On a hosted site without an isolated
  // scan network, Nmap and ZAP sit out and the header and TLS check runs on its own.
  const permitted = (["nmap", "owasp_zap", "http_inspector"] as LiveTool[]).filter((t) => toolPermitted(t, planned) && (!installed || installed.includes(t)));
  const needIsolation = toolsNeedingIsolation(target.url, permitted, isolated);
  const tools = permitted.filter((t) => !needIsolation.includes(t));
  const isolationNote = needIsolation.length
    ? `${needIsolation.map((t) => TOOL_NAME[t].replace(/^the /, "")).join(" and ")} ${needIsolation.length === 1 ? "is" : "are"} left out: on a hosted site ${needIsolation.length === 1 ? "it needs" : "they need"} an isolated scan network first (AIVERA_SCAN_EGRESS_ISOLATED on the server). The header and TLS check runs on its own.`
    : null;
  const quote = (list: string[]) => list.map((a) => `“${a}”`).join(" and ");
  React.useEffect(() => {
    if (IS_API)
      void scanService
        .automatedCapabilities()
        .then((c) => {
          setLiveAvailable(c.enabled);
          setInstalled(c.tools);
          setIsolated(!!c.egressIsolated);
        })
        .catch(() => setLiveAvailable(false));
  }, []);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [starting, setStarting] = React.useState(false);
  const lastScan = useDataStore((s) =>
    s.scans.filter((x) => x.targetId === target.id && x.status === "completed").sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""))[0],
  );
  const lastScanFindings = useDataStore((s) => (lastScan ? s.findings.filter((f) => f.scanId === lastScan.id).length : 0));
  const pendingCount = useDataStore((s) => s.findings.filter((f) => f.targetId === target.id && awaitsReview(f)).length);
  const activeCount = useDataStore((s) => s.scans.filter((scan) => scan.targetId === target.id && ["queued", "running", "paused"].includes(scan.status)).length);

  const authorized = target.authorizationStatus === "authorized" && target.authorizationConfirmed;
  const reviewRequired = canRun && authorized && !!target.projectId && activeCount === 0 && pendingCount > 0;
  const reviewUrl = `/findings?target=${target.id}&status=unverified`;
  // Why a scan can't start yet, in plain words, with a way to fix it where there is one.
  let blocker: { text: string; fix?: React.ReactNode } | null = null;
  if (!canRun) blocker = { text: "Your role can't start scans. Ask an administrator or a security tester." };
  else if (!authorized) blocker = { text: "The owner's permission for this website isn't confirmed yet." };
  else if (!target.projectId) blocker = { text: "Add this website to a project first (see the box above)." };
  else if (activeCount) blocker = { text: "A scan is already in progress for this website." };
  else if (reviewRequired) blocker = null; // The review queue becomes the primary action below.
  else if (!IS_API) blocker = null; // demo: a practice scan is one click away below
  else if (!liveAvailable) blocker = { text: "Live scanning is turned off on the AIVERA server. An administrator can turn it on in server/.env." };

  // Demo mode: a practice run generated in the browser. Nothing is sent to the website.
  const practice = async () => {
    setStarting(true);
    try {
      const scan = await scanService.runDemoSimulation(
        { name: `${target.name} practice scan`, projectId: target.projectId!, targetId: target.id, config: { tools: ["owasp_zap", "http_inspector"], categories: target.scope.allowedCategories, profile: "baseline", timeLimitMinutes: 10, requestsPerSecond: 2, maxConcurrency: 1, outputFormat: "json", respectExclusions: true, scopeConfirmed: true } },
        (count) => toast.success(`Practice scan ${scan.code} finished`, { description: `${count} practice finding(s) to review.`, action: { label: "Review", onClick: () => navigate(workflowUrl("/findings", target.id, scan.id)) } }),
      );
      navigate(workflowUrl(`/scans/${scan.id}`, target.id));
    } finally {
      setStarting(false);
    }
  };

  const start = async () => {
    setStarting(true);
    try {
      if (toAdd.length) await targetService.updateScope(target.id, { ...target.scope, allowedActivities: planned });
      const scan = await scanService.startRealAssessment({
        name: `${target.name} scan`,
        projectId: target.projectId!,
        targetId: target.id,
        config: { tools, categories: target.scope.allowedCategories, profile: "baseline", timeLimitMinutes: 10, requestsPerSecond: 2, maxConcurrency: 1, outputFormat: "json", respectExclusions: true, scopeConfirmed: true },
      });
      toast.success(`Scan ${scan.code} started`, { description: toAdd.length ? `Added ${quote(toAdd)} to the scope. Results usually arrive in about two minutes.` : "Results usually arrive in about two minutes. Review the saved results when it finishes." });
      navigate(workflowUrl(`/scans/${scan.id}`, target.id));
    } catch (e) {
      toast.error("Could not start the scan", { description: (e as Error).message });
    } finally {
      setStarting(false);
    }
  };

  return (
    <section data-tour="quick-scan" aria-label={reviewRequired ? "Review findings before scanning" : "Scan this website"} className={embedded ? "" : "rounded-xl border border-primary/30 bg-gradient-to-br from-primary/[0.07] to-transparent p-5"}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
            <ScanLine className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            {eyebrow && <p className="text-xs font-medium text-primary">{eyebrow}</p>}
            <h2 className="text-lg font-semibold tracking-tight">{reviewRequired ? `Review ${pendingCount} finding${pendingCount === 1 ? "" : "s"} before the next scan` : showTargetName ? `Scan ${target.name}` : "Scan this website"}</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {reviewRequired
                ? "Confirm or reject the remaining findings. Then return here to scan again."
                : IS_API
                ? `Runs ${tools.length ? tools.map((t) => TOOL_NAME[t]).join(", ").replace(/, ([^,]*)$/, " and $1") : "the security tools"} inside the approved scope with gentle settings. About two minutes; every result waits for your review.`
                : "Demo mode: makes practice results in your browser. Nothing is sent to the website."}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {lastScan ? (
                <>
                  Last scanned {formatRelative(lastScan.completedAt ?? lastScan.createdAt)} ·{" "}
                  <Link to={`/scans/${lastScan.id}`} className="text-primary hover:underline">
                    {lastScan.code}, {lastScanFindings} finding{lastScanFindings === 1 ? "" : "s"}
                  </Link>
                </>
              ) : (
                "Not scanned yet."
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!reviewRequired && <Button variant="ghost" size="sm" asChild>
            <Link to={`/scans/new?project=${target.projectId ?? ""}&target=${target.id}`}>
              <Settings2 /> More options
            </Link>
          </Button>}
          {reviewRequired ? (
            <Button className="rounded-full" asChild>
              <Link to={reviewUrl}><FileCheck2 /> Review {pendingCount} finding{pendingCount === 1 ? "" : "s"}</Link>
            </Button>
          ) : IS_API ? (
            <Button className="rounded-full" disabled={!!blocker || starting} onClick={() => setConfirmOpen(true)}>
              {starting ? <Loader2 className="animate-spin" /> : <ScanLine />} {lastScan ? "Run full scan again" : "Scan this website"}
            </Button>
          ) : (
            <Button className="rounded-full" disabled={!!blocker || starting} onClick={practice}>
              {starting ? <Loader2 className="animate-spin" /> : <FlaskConical />} Run practice scan
            </Button>
          )}
        </div>
      </div>
      {IS_API && !blocker && !reviewRequired && (toAdd.length > 0 || leftOut.length > 0 || !!isolationNote) && (
        <div role="note" className="mt-4 flex gap-3 rounded-lg bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] px-3 py-2.5 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 space-y-1">
            {toAdd.length > 0 && <p>Starting the scan also allows {quote(toAdd)} in this website's scope.</p>}
            {isolationNote && <p className="text-muted-foreground">Not included: {isolationNote}</p>}
            {leftOut.map((l) => (
              <p key={l.activity} className="text-muted-foreground">
                Not included: {l.activity}. {l.reason}
                {onEditScope && (
                  <button type="button" onClick={onEditScope} className="ml-1 font-medium text-primary hover:underline">
                    Edit scope
                  </button>
                )}
              </p>
            ))}
          </div>
        </div>
      )}
      {blocker && (
        <p role="note" className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-sev-medium/12 px-3 py-2 text-sm">
          <CircleAlert className="size-4 shrink-0 text-warning" aria-hidden />
          <span className="min-w-0 flex-1">{blocker.text}</span>
          {blocker.fix}
        </p>
      )}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Scan ${target.name}?`}
        description={`AIVERA will send real, gentle requests to ${target.url} and only to the approved hosts and paths.${toAdd.length ? ` It also adds ${quote(toAdd)} to this website's scope.` : ""} Only continue if you have the owner's permission and it's okay to test now.`}
        confirmLabel="Start scan"
        onConfirm={start}
      />
    </section>
  );
}
