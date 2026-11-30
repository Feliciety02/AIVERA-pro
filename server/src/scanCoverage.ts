/** Explicit observations that support (or do not support) an absence claim. */
import type { ScanResult, Target, VulnerabilityFinding } from "@/types";
import { nmapPortsInScope } from "@/features/scanPermissions";
import type { AutomatedTool, ToolOutput } from "./automatedAssessment.ts";

type Coverage = NonNullable<ScanResult["coverage"]>;
const samePage = (a: string, b: string) => {
  try { return new URL(a).href === new URL(b).href; } catch { return false; }
};

export function coverageFor(tool: AutomatedTool, target: Target, output: ToolOutput): Coverage {
  if (tool === "http_inspector") {
    const observation = JSON.parse(output.raw) as { status?: number };
    const partial = observation.status === undefined || output.parsed.warnings.length > 0;
    return { checkedUrls: observation.status === undefined ? [] : [target.url], checkedPorts: [], partial,
      note: partial ? "The page answered, but part of the header or TLS check could not finish." : "One GET and the configured TLS checks completed on this exact page." };
  }
  if (tool === "nmap") {
    const hostAnswered = output.parsed.hosts.some((host) => host.state === "up");
    // Nmap can report a host as up even when --host-timeout interrupted its port work.
    const completed = /<finished\b[^>]*\bexit="success"/.test(output.raw) && !/<host\b[^>]*\btimedout="true"/.test(output.raw);
    const partial = !hostAnswered || !completed || output.parsed.warnings.length > 0;
    return { checkedUrls: [], checkedPorts: hostAnswered ? nmapPortsInScope(target.url, target.scope.inScopeHosts) : [], partial,
      note: partial ? "The host or port observations were incomplete." : "The approved TCP ports were probed on this host." };
  }
  const reported = output.parsed.alerts.flatMap((alert) => alert.instances.map((instance) => instance.uri)).filter(Boolean);
  return { checkedUrls: [...new Set(reported)], checkedPorts: [], partial: true,
    note: "The ZAP report lists pages with alerts, but does not prove every page the crawler visited. Missing alerts cannot suggest a fix." };
}

export function coversOriginalFinding(finding: Pick<VulnerabilityFinding, "affectedAsset" | "templateKey">, coverage: Coverage, tool: AutomatedTool): boolean {
  if (coverage.partial) return false;
  if (tool === "nmap") {
    const port = Number(/^import:nmap:(\d+)$/.exec(finding.templateKey)?.[1]);
    return Number.isInteger(port) && coverage.checkedPorts.includes(port);
  }
  return coverage.checkedUrls.some((url) => samePage(url, finding.affectedAsset));
}
