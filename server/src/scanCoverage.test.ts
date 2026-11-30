import { test } from "node:test";
import assert from "node:assert/strict";
import type { Target } from "@/types";
import type { ToolOutput } from "./automatedAssessment.ts";
import { coverageFor, coversOriginalFinding } from "./scanCoverage.ts";

const target = { url: "http://127.0.0.1:29671/", scope: { inScopeHosts: ["127.0.0.1:29671"] } } as Target;

test("a clean exact-page inspector check supports an absence suggestion", () => {
  const out = { raw: JSON.stringify({ status: 200 }), parsed: { warnings: [], hosts: [], alerts: [] } } as unknown as ToolOutput;
  const coverage = coverageFor("http_inspector", target, out);
  assert.equal(coversOriginalFinding({ affectedAsset: target.url, templateKey: "import:inspector:insp-csp" }, coverage, "http_inspector"), true);
  assert.equal(coversOriginalFinding({ affectedAsset: `${target.url}other`, templateKey: "import:inspector:insp-csp" }, coverage, "http_inspector"), false);
  out.parsed.warnings.push("TLS check failed");
  assert.equal(coversOriginalFinding({ affectedAsset: target.url, templateKey: "import:inspector:insp-csp" }, coverageFor("http_inspector", target, out), "http_inspector"), false);
});

test("a completed port probe can observe a port that is now closed", () => {
  const out = { raw: '<nmaprun><host><status state="up"/></host><runstats><finished exit="success"/></runstats></nmaprun>', parsed: { warnings: [], hosts: [{ state: "up", ports: [] }], alerts: [] } } as unknown as ToolOutput;
  const coverage = coverageFor("nmap", target, out);
  assert.equal(coversOriginalFinding({ affectedAsset: "127.0.0.1 tcp/29671", templateKey: "import:nmap:29671" }, coverage, "nmap"), true);
  out.raw = '<nmaprun><host timedout="true"><status state="up"/></host><runstats><finished exit="success"/></runstats></nmaprun>';
  assert.equal(coversOriginalFinding({ affectedAsset: "127.0.0.1 tcp/29671", templateKey: "import:nmap:29671" }, coverageFor("nmap", target, out), "nmap"), false);
});

test("a ZAP alert report alone cannot prove a missing page was checked", () => {
  const out = { raw: "{}", parsed: { warnings: [], hosts: [], alerts: [] } } as unknown as ToolOutput;
  const coverage = coverageFor("owasp_zap", target, out);
  assert.equal(coverage.partial, true);
  assert.equal(coversOriginalFinding({ affectedAsset: target.url, templateKey: "import:zap:10021" }, coverage, "owasp_zap"), false);
});
