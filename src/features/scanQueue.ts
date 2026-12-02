import { awaitsReview } from "@/features/scanLifecycle";
import { SEVERITY_META } from "@/lib/constants";
import type { Scan, VulnerabilityFinding } from "@/types";
import { workflowUrl } from "@/features/workflowContext";

/** Every scan and import entry uses the same per-website review gate as the server. */
export function scanQueueForTarget(targetId: string, scans: Scan[], findings: VulnerabilityFinding[]) {
  return {
    active: scans.filter((scan) => scan.targetId === targetId && ["queued", "running", "paused"].includes(scan.status)).length,
    pending: findings.filter((finding) => finding.targetId === targetId && awaitsReview(finding)).length,
  };
}

export const reviewQueueUrl = (targetId: string) => `/findings?target=${encodeURIComponent(targetId)}&status=unverified`;

/** Send the reviewer to the most urgent pending observation in this scan. */
export function firstPendingForScan(scanId: string, findings: VulnerabilityFinding[]) {
  return findings.filter((finding) => finding.scanId === scanId && awaitsReview(finding))
    .sort((a, b) => SEVERITY_META[b.severity].rank - SEVERITY_META[a.severity].rank || a.discoveredAt.localeCompare(b.discoveredAt) || a.code.localeCompare(b.code))[0];
}

export function reviewDestinationForScan(scan: Scan, findings: VulnerabilityFinding[]) {
  const first = firstPendingForScan(scan.id, findings);
  return workflowUrl(first ? `/findings/${first.id}` : "/findings", scan.targetId, scan.id);
}
