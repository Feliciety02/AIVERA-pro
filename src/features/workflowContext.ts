/** Shareable website and scan context across existing workflow routes. */
export function workflowUrl(path: string, target?: string | null, scan?: string | null) {
  const [pathname, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  if (target) params.set("target", target);
  if (scan) params.set("scan", scan);
  const suffix = params.toString();
  return `${pathname}${suffix ? `?${suffix}` : ""}`;
}
