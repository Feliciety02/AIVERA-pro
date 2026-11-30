import * as React from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useDataStore } from "@/stores/dataStore";
import { IS_API } from "@/services";
import { refresh } from "@/services/api/sync";
import { api } from "@/services/api/http";
import type { Notification, Scan } from "@/types";

const ACTIVE_POLL_MS = 5_000;
const IDLE_POLL_MS = 60_000;
const FULL_REFRESH_MS = 5 * 60_000;
type LiveSnapshot = { activeScans: Pick<Scan, "id" | "status" | "progress" | "stage">[]; activeRetests: string[]; notifications: Notification[] };

/**
 * Full app only. Keeps data fresh while a scan runs (faster) or idles (slower), and pops up any
 * notification that arrives after the page loaded, so a scan that finishes, fails or is
 * interrupted is seen on whatever page you are on.
 */
export function LiveUpdates() {
  const navigate = useNavigate();
  const scanActive = useDataStore((s) => s.scans.some((x) => x.dataOrigin === "real" && (x.status === "queued" || x.status === "running")) || s.remediation.some((x) => x.autoRetestStatus === "queued" || x.autoRetestStatus === "running"));
  const notifications = useDataStore((s) => s.notifications);
  const seen = React.useRef<Set<string> | null>(null);

  React.useEffect(() => {
    if (!IS_API) return;
    let busy = false;
    const poll = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const live = await api<LiveSnapshot>("/live", { silent: true });
        const current = useDataStore.getState();
        const active = current.scans.filter((s) => s.dataOrigin === "real" && (s.status === "queued" || s.status === "running")).map((s) => s.id);
        const retests = current.remediation.filter((t) => t.autoRetestStatus === "queued" || t.autoRetestStatus === "running").map((t) => t.id);
        const changed = active.length !== live.activeScans.length || active.some((id) => !live.activeScans.some((s) => s.id === id))
          || retests.length !== live.activeRetests.length || retests.some((id) => !live.activeRetests.includes(id))
          || live.notifications.some((n) => !current.notifications.some((old) => old.id === n.id));
        if (changed) await refresh();
        else {
          const progress = new Map(live.activeScans.map((s) => [s.id, s]));
          useDataStore.setState({ notifications: live.notifications, scans: current.scans.map((s) => ({ ...s, ...(progress.get(s.id) ?? {}) })) });
        }
      } catch { /* the next poll retries; the API client handles expired sessions */ }
      finally { busy = false; }
    };
    const timer = setInterval(() => {
      void poll();
    }, scanActive ? ACTIVE_POLL_MS : IDLE_POLL_MS);
    const onVisible = () => { if (document.visibilityState === "visible") void poll(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [scanActive]);

  React.useEffect(() => {
    if (!IS_API) return;
    const timer = setInterval(() => { if (document.visibilityState === "visible") void refresh().catch(() => undefined); }, FULL_REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (!IS_API) return;
    // The first list is history: remember it without popping anything up.
    if (!seen.current) {
      seen.current = new Set(notifications.map((n) => n.id));
      return;
    }
    const fresh = notifications.filter((n) => !n.read && !seen.current!.has(n.id));
    for (const n of notifications) seen.current.add(n.id);
    for (const n of fresh.slice(0, 3)) show(n, navigate);
  }, [notifications, navigate]);

  return null;
}

function show(n: Notification, navigate: (to: string) => void) {
  const opts = { description: n.message, duration: n.tone === "critical" || n.tone === "warning" ? 12_000 : 6_000, action: n.link ? { label: "Open", onClick: () => navigate(n.link!) } : undefined };
  if (n.tone === "critical") toast.error(n.title, opts);
  else if (n.tone === "warning") toast.warning(n.title, opts);
  else if (n.tone === "success") toast.success(n.title, opts);
  else toast.info(n.title, opts);
}
