import { awaitsReview } from "@/features/scanLifecycle";
import type { Scan, VulnerabilityFinding } from "@/types";

/** Every scan and import entry uses the same per-website review gate as the server. */
export function scanQueueForTarget(targetId: string, scans: Scan[], findings: VulnerabilityFinding[]) {
  return {
    active: scans.filter((scan) => scan.targetId === targetId && ["queued", "running", "paused"].includes(scan.status)).length,
    pending: findings.filter((finding) => finding.targetId === targetId && awaitsReview(finding)).length,
  };
}

export const reviewQueueUrl = (targetId: string) => `/findings?target=${encodeURIComponent(targetId)}&status=unverified`;
