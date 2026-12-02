import { awaitsReview } from "@/features/scanLifecycle";
import type { RemediationTask, Report, Scan, Target, VulnerabilityFinding } from "@/types";

export type NextActionKey = "website" | "scan" | "review" | "fix" | "report" | "complete";
export interface NextAction { key: NextActionKey; title: string; body: string; label: string; to: string }

/** One action based on the selected website's actual workflow state. */
export function nextActionForWebsite(target: Target | undefined, scans: Scan[], findings: VulnerabilityFinding[], tasks: RemediationTask[], reports: Report[], isApi: boolean): NextAction {
  if (!target) return { key: "website", title: "Add the website you'll test", body: "Add a website and record the owner's permission before scanning.", label: "Add a website", to: "/targets/new" };
  if (target.authorizationStatus !== "authorized" || !target.authorizationConfirmed || !target.projectId)
    return { key: "website", title: "Finish setting up your website", body: `${target.name} needs a project and confirmed permission before testing.`, label: "Open website", to: `/targets/${target.id}` };

  const targetScans = scans.filter((scan) => scan.targetId === target.id);
  const active = targetScans.find((scan) => ["queued", "running", "paused"].includes(scan.status));
  if (active) return { key: "scan", title: active.status === "paused" ? "Scan paused" : active.status === "queued" ? "Scan queued" : "Scan in progress", body: active.status === "paused" ? `Open ${active.code} to see its status.` : `Open ${active.code} to see its status. Findings appear when it finishes.`, label: "Open scan", to: `/scans/${active.id}?target=${encodeURIComponent(target.id)}` };

  const pending = findings.filter((finding) => finding.targetId === target.id && awaitsReview(finding));
  if (pending.length) return { key: "review", title: `Review ${pending.length} finding${pending.length === 1 ? "" : "s"}`, body: "Check the evidence and confirm or reject each observation.", label: "Start reviewing", to: `/findings?target=${encodeURIComponent(target.id)}&status=unverified` };

  if (!targetScans.some((scan) => scan.status === "completed"))
    return { key: "scan", title: `Scan ${target.name}`, body: isApi ? "Run approved checks. Review the saved results when the scan finishes." : "Run a practice scan in your browser. No traffic goes to the website.", label: "Open website", to: `/targets/${target.id}` };

  const confirmed = findings.filter((finding) => finding.targetId === target.id && finding.verificationStatus === "confirmed" && finding.severity !== "info");
  const missingTasks = confirmed.filter((finding) => !tasks.some((task) => task.findingId === finding.id));
  if (missingTasks.length) return { key: "fix", title: "Check fix ownership", body: isApi ? "A confirmed finding has no fix task. Check its assignment or project team." : "Assign a fix task to the confirmed finding.", label: "Open findings", to: `/findings?target=${encodeURIComponent(target.id)}&status=confirmed` };

  const report = reports.filter((item) => item.projectId === target.projectId && item.targetIds.includes(target.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (report) return { key: report.status === "final" ? "complete" : "report", title: report.status === "final" ? "Report approved" : report.status === "in_review" ? "Report awaiting approval" : "Report draft ready", body: report.status === "final" ? "The final report is ready to share." : report.status === "in_review" ? "Open the report to see its approval status." : "Review the draft before submitting it.", label: "Open report", to: `/reports/${report.id}?target=${encodeURIComponent(target.id)}` };

  if (isApi && confirmed.length) return { key: "report", title: "Check report availability", body: "When a report writer is assigned, a draft is prepared after review. Check whether it is ready.", label: "Open reports", to: `/reports?target=${encodeURIComponent(target.id)}` };
  return { key: "report", title: "Create the report", body: "Document the completed checks and reviewed findings, including when none were confirmed.", label: "Create report", to: `/reports?new=1&project=${encodeURIComponent(target.projectId)}&target=${encodeURIComponent(target.id)}` };
}
