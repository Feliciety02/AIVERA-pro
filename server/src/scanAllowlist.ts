import { prisma } from "./db.ts";
import { setApprovedScanHosts } from "./egress.ts";

/** The environment list is the initial value; a saved admin list takes precedence, even if empty. */
export async function loadApprovedScanHosts(): Promise<void> {
  const row = await prisma.appSetting.findUnique({ where: { id: "scan_allowlist" } });
  const value = row?.value as { hosts?: unknown } | undefined;
  setApprovedScanHosts(Array.isArray(value?.hosts) && value.hosts.every((x) => typeof x === "string") ? value.hosts : null);
}

export async function saveApprovedScanHosts(hosts: string[]): Promise<void> {
  await prisma.appSetting.upsert({
    where: { id: "scan_allowlist" },
    create: { id: "scan_allowlist", value: { hosts } },
    update: { value: { hosts } },
  });
  setApprovedScanHosts(hosts);
}
