import * as React from "react";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router";
import { Bell, CheckCheck, LogOut, Menu, ScanLine, Search, Settings, Trash2, UserRoundCog, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger, Hint, Avatar } from "@/components/ui/misc";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useDataStore } from "@/stores/dataStore";
import { useUIStore } from "@/stores/sessionStore";
import { useCurrentUser } from "@/hooks";
import { cn, initials } from "@/lib/utils";
import { formatRelative } from "@/lib/format";
import { ROLE_META } from "@/lib/constants";
import { authService, IS_API, notificationService } from "@/services";
import { userService } from "@/services";
import { can } from "@/lib/permissions";
import { GlobalSearch } from "./GlobalSearch";

const toneDot: Record<string, string> = { info: "bg-sev-low", success: "bg-primary", warning: "bg-sev-medium", critical: "bg-sev-critical" };

export function NotificationPanel() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const users = useDataStore((s) => s.users);
  const notifications = useDataStore((s) => s.notifications);
  const { markRead, markAllRead: markAll, clear } = notificationService;
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Notifications (${unread} unread)`} className="relative">
          <Bell />
          {unread > 0 && <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-sev-critical text-[9px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,380px)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-[11px] text-muted-foreground">{IS_API ? "Updates from AIVERA activity" : "Demo notifications generated from in-app activity"}</p>
          </div>
          <div className="flex gap-1">
            <Hint label="Mark all as read">
              <Button variant="ghost" size="icon-sm" aria-label="Mark all as read" onClick={markAll} disabled={!unread}>
                <CheckCheck />
              </Button>
            </Hint>
            <Hint label="Clear all">
              <Button variant="ghost" size="icon-sm" aria-label="Clear notifications" onClick={clear} disabled={!notifications.length}>
                <Trash2 />
              </Button>
            </Hint>
          </div>
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {notifications.length === 0 && <li className="px-4 py-10 text-center text-xs text-muted-foreground">You're all caught up.</li>}
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  markRead(n.id);
                  if (n.link) navigate(n.link);
                }}
                className={cn("flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left hover:bg-accent/50", !n.read && "bg-primary/[0.03]")}
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", toneDot[n.tone], n.read && "opacity-30")} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-xs", !n.read && "font-semibold")}>{n.title}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{n.message}</span>
                  <span className="mt-1 block text-[10px] text-muted-foreground/70">{formatRelative(n.createdAt)}</span>
                  {n.emailStatus && <span className="mt-1 block text-[10px] text-muted-foreground/70">
                    {n.emailStatus === "sent" ? "Email sent" : n.emailStatus === "failed" ? "Email delivery failed" : n.emailStatus === "cancelled" ? "Email cancelled" : "Email queued for delivery"}
                  </span>}
                </span>
              </button>
              {n.title === "New account waiting for approval" && n.link?.startsWith("/users?approve=") && can(user?.role, "manage_users") && (() => {
                const id = new URLSearchParams(n.link.split("?")[1]).get("approve");
                const applicant = users.find((u) => u.id === id && u.status === "invited");
                return applicant ? <div className="border-b border-border/60 px-4 pb-3"><Button size="sm" onClick={async () => {
                  try { await userService.update(applicant.id, { status: "active" }); markRead(n.id); toast.success(`${applicant.name} approved`); }
                  catch (e) { toast.error((e as Error).message); }
                }}>Approve {applicant.name}</Button></div> : null;
              })()}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function UserMenu() {
  const user = useCurrentUser();
  const signOut = authService.signOut;
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none" aria-label="Open user menu">
          <Avatar initials={initials(user.name)} seed={user.name.length} />
          <span className="hidden text-left leading-tight xl:block">
            <span className="block text-xs font-medium">{user.name}</span>
            <span className="block text-[10px] text-muted-foreground">{ROLE_META[user.role].label}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium text-foreground">{user.name}</p>
          <p className="text-[11px] text-muted-foreground">{user.email}</p>
          {!IS_API && <p className="mt-1 text-[10px] text-sev-medium">Demo account, not real authentication</p>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/settings")}>
          <UserRoundCog /> Account preferences
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/settings")}>
          <Settings /> Settings
        </DropdownMenuItem>
        {!IS_API && (
          <DropdownMenuItem onSelect={() => navigate("/login")}>
            <Users /> Switch demo account
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={async () => {
            await signOut();
            navigate("/login");
          }}
        >
          <LogOut /> {IS_API ? "Sign out" : "Sign out of demo"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const user = useCurrentUser();
  const setMobileNav = useUIStore((s) => s.setMobileNav);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  // One menu button for every screen size: wide screens fold the sidebar, narrow screens open the drawer.
  const onMenu = () => (window.matchMedia("(min-width: 1024px)").matches ? toggleSidebar() : setMobileNav(true));
  const setCommandOpen = useUIStore((s) => s.setCommandOpen);

  const scans = useDataStore((s) => s.scans);
  const activeScans = can(user?.role, "run_demo_scans") ? scans.filter((scan) => ["queued", "running", "paused"].includes(scan.status)) : [];
  const currentScan = activeScans[0];

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 bg-background/85 px-4 backdrop-blur-md print:hidden lg:px-6">
      <Button variant="ghost" size="icon-sm" aria-label="Main menu" onClick={onMenu}>
        <Menu />
      </Button>
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="mx-auto flex h-11 w-full max-w-xl items-center gap-3 rounded-full bg-secondary px-5 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        aria-label="Search (Ctrl+K)"
      >
        <Search className="size-4" />
        <span className="hidden truncate sm:inline">Search projects, targets, findings</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 py-px font-sans text-[11px] sm:inline">Ctrl K</kbd>
      </button>
      <div className="flex items-center gap-1">
        {currentScan && <Link
          to={activeScans.length === 1 ? `/scans/${currentScan.id}` : "/scans"}
          className="mr-2 inline-flex h-9 items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 text-xs font-medium text-primary hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={activeScans.length === 1 ? `Open ${currentScan.name}, ${currentScan.status}, ${currentScan.progress}% complete` : `Open ${activeScans.length} active scans`}
          title={activeScans.length === 1 ? `${currentScan.name}: ${currentScan.stage ?? currentScan.status}` : `${activeScans.length} scans active`}
        >
          <ScanLine className="size-4 animate-pulse" aria-hidden />
          <span className="hidden whitespace-nowrap sm:inline">{activeScans.length > 1 ? `${activeScans.length} scans active` : currentScan.status === "running" ? `Scanning ${currentScan.progress}%` : currentScan.status === "paused" ? "Scan paused" : "Scan queued"}</span>
        </Link>}
        <NotificationPanel />
        <UserMenu />
      </div>
      <GlobalSearch />
    </header>
  );
}
