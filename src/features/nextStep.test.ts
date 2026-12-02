import assert from "node:assert/strict";
import { test } from "node:test";
import { nextActionForWebsite } from "./nextStep.ts";
import { firstPendingForScan, reviewDestinationForScan } from "./scanQueue.ts";
import type { RemediationTask, Report, Scan, Target, VulnerabilityFinding } from "@/types";

const target = { id: "site-1", name: "Example", projectId: "project-1", authorizationStatus: "authorized", authorizationConfirmed: true } as Target;
const scan = (id: string, status: Scan["status"] = "completed") => ({ id, code: id, targetId: target.id, status }) as Scan;
const finding = (id: string, scanId: string, severity: VulnerabilityFinding["severity"], verificationStatus: VulnerabilityFinding["verificationStatus"] = "pending") =>
  ({ id, code: id, targetId: target.id, scanId, severity, verificationStatus, discoveredAt: "2026-12-01T00:00:00Z" }) as VulnerabilityFinding;

test("an active scan is the next action even when an older scan completed", () => {
  const next = nextActionForWebsite(target, [scan("older"), scan("active", "running")], [], [], [], true);
  assert.equal(next.key, "scan");
  assert.match(next.to, /active/);
  assert.doesNotMatch(next.body, /AI explains/);
});

test("paused scans expose their status without promising AI", () => {
  const next = nextActionForWebsite(target, [scan("paused", "paused")], [], [], [], false);
  assert.equal(next.title, "Scan paused");
  assert.equal(next.label, "Open scan");
  assert.doesNotMatch(next.body, /AI/i);
});

test("review takes priority over report and automatically created fix tasks", () => {
  const pending = finding("pending", "scan-1", "high");
  const report = { id: "report-1", projectId: target.projectId, targetIds: [target.id], status: "draft" } as Report;
  const next = nextActionForWebsite(target, [scan("scan-1")], [pending], [], [report], true);
  assert.equal(next.key, "review");
  assert.match(next.to, /status=unverified/);
});

test("the existing automatic report draft is opened, not created again", () => {
  const confirmed = finding("confirmed", "scan-1", "high", "confirmed");
  const task = { findingId: confirmed.id } as RemediationTask;
  const report = { id: "report-1", projectId: target.projectId, targetIds: [target.id], status: "draft", createdAt: "2026-12-01T00:00:00Z" } as Report;
  const next = nextActionForWebsite(target, [scan("scan-1")], [confirmed], [task], [report], true);
  assert.equal(next.label, "Open report");
  assert.match(next.to, /report-1/);
});

test("missing automatic fix task asks for an assignment check, not manual creation", () => {
  const next = nextActionForWebsite(target, [scan("scan-1")], [finding("confirmed", "scan-1", "high", "confirmed")], [], [], true);
  assert.equal(next.key, "fix");
  assert.match(next.body, /no fix task/i);
  assert.doesNotMatch(next.body, /create/i);
});

test("first pending finding is selected by severity within the scan", () => {
  const found = firstPendingForScan("scan-1", [finding("low", "scan-1", "low"), finding("high", "scan-1", "high"), finding("other", "scan-2", "critical"), finding("done", "scan-1", "critical", "confirmed")]);
  assert.equal(found?.id, "high");
  assert.equal(firstPendingForScan("scan-1", [finding("done", "scan-1", "high", "confirmed")]), undefined);
  assert.equal(reviewDestinationForScan(scan("scan-1"), [finding("low", "scan-1", "low"), finding("high", "scan-1", "high")]), "/findings/high?target=site-1&scan=scan-1");
  assert.equal(reviewDestinationForScan(scan("scan-1"), [finding("done", "scan-1", "high", "confirmed")]), "/findings?target=site-1&scan=scan-1");
});
