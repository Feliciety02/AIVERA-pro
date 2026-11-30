import * as React from "react";
import { DIALOG_GUIDES } from "@/features/dialogGuides";
import { DialogGuide } from "@/components/shared/DialogGuide";
import type { ColumnDef } from "@tanstack/react-table";
import { Check, Minus } from "lucide-react";
import { toast } from "sonner";
import { ContentContainer, PageHeader } from "@/components/layout/AppShell";
import { Collapsible } from "@/components/shared/DetailLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTable } from "@/components/shared/DataTable";
import { Callout, KeyValue, UserChip } from "@/components/shared/display";
import { ToneBadge } from "@/components/security/badges";
import { ChoiceCard } from "@/components/forms/fields";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser, useDocumentTitle, useInitialLoading } from "@/hooks";
import { ROLE_META } from "@/lib/constants";
import { can, PERMISSION_LABELS, permissionsFor, ROLE_ORDER, type Permission } from "@/lib/permissions";
import { formatDate, formatRelative } from "@/lib/format";
import { IS_API, userService } from "@/services";
import type { AccountStatus, User, UserRole } from "@/types";

const ROLES: UserRole[] = ROLE_ORDER;
const STATUS_TONE: Record<AccountStatus, "primary" | "warning" | "danger"> = { active: "primary", invited: "warning", suspended: "danger" };

function UserEditor({ user, onClose, isSelf }: { user: User; onClose: () => void; isSelf: boolean }) {
  const projects = useDataStore((s) => s.projects);
  const activity = useDataStore((s) => s.activity);
  const [role, setRole] = React.useState(user.role);
  const [status, setStatus] = React.useState(user.status);
  const [email, setEmail] = React.useState(user.email);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [assigned, setAssigned] = React.useState(user.assignedProjectIds);
  const mine = activity.filter((a) => a.userId === user.id);
  return (
    <>
      <SheetBody className="space-y-5">
        {!isSelf && <DialogGuide guideKey="userEditor" steps={DIALOG_GUIDES.userEditor} inSheet />}
        <dl className="grid grid-cols-2 gap-4">
          <KeyValue label="Email">{user.email}</KeyValue>
          <KeyValue label="Title">{user.title}</KeyValue>
          <KeyValue label="Created">{formatDate(user.createdAt)}</KeyValue>
          <KeyValue label="Last active">{formatRelative(user.lastActiveAt)}</KeyValue>
        </dl>
        <div className="space-y-1.5">
          <label htmlFor="user-email" className="text-xs font-medium">Email for sign-in and urgent notices</label>
          <Input id="user-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          {isSelf && IS_API && email.trim().toLowerCase() !== user.email && <>
            <label htmlFor="user-password" className="block text-xs font-medium">Current password</label>
            <Input id="user-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          </>}
          <p className="text-[11px] text-muted-foreground">Use an inbox you can open. Changing this address also changes the sign-in email.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Role</p>
            <Select value={role} onValueChange={(v) => setRole(v as UserRole)} disabled={isSelf}>
              <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_META[r].label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Account status</p>
            <Select value={status} onValueChange={(v) => setStatus(v as AccountStatus)} disabled={isSelf}>
              <SelectTrigger aria-label="Account status"><SelectValue /></SelectTrigger>
              <SelectContent>{(["active", "invited", "suspended"] as AccountStatus[]).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        {isSelf && <p className="text-[11px] text-muted-foreground">You cannot change your own role or status in the demo.</p>}
        <div className="space-y-2" data-guide="user-projects">
          <p className="text-xs font-medium">Assigned projects</p>
          <div className="space-y-1.5">
            {projects.map((p) => (
              <ChoiceCard key={p.id} checked={assigned.includes(p.id)} onToggle={() => setAssigned(assigned.includes(p.id) ? assigned.filter((x) => x !== p.id) : [...assigned, p.id])} title={p.name} description={p.code} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium">Activity summary</p>
          <p className="text-xs text-muted-foreground">{mine.length} logged action(s). Most recent: {mine[0] ? `${mine[0].description} (${formatRelative(mine[0].timestamp)})` : "none"}.</p>
        </div>
      </SheetBody>
      <SheetFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button
          onClick={async () => {
            await userService.update(user.id, { ...(isSelf ? {} : { role, status }), email: email.trim().toLowerCase(),
              ...(isSelf && email.trim().toLowerCase() !== user.email ? { currentPassword } : {}), assignedProjectIds: assigned });
            toast.success(`Updated ${user.name}`, { description: status !== "active" || role !== user.role ? "Any open work they can no longer do was handed to someone else on the project." : undefined });
            onClose();
          }}
        >
          Save user
        </Button>
      </SheetFooter>
    </>
  );
}

export default function UsersPage() {
  useDocumentTitle("Users");
  const loading = useInitialLoading();
  const me = useCurrentUser();
  const users = useDataStore((s) => s.users);
  const [editing, setEditing] = React.useState<User | null>(null);

  if (!can(me?.role, "manage_users"))
    return (
      <ContentContainer>
        <PageHeader title="Users" />
        <Callout tone="warning">Only an administrator can manage users.</Callout>
      </ContentContainer>
    );

  const columns: ColumnDef<User, unknown>[] = [
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => (
        <div className="min-w-0">
          <UserChip user={row.original} />
          <p className="mt-0.5 truncate pl-8 text-[11px] text-muted-foreground">{row.original.email}</p>
        </div>
      ),
    },
    { accessorKey: "role", header: "Role", cell: ({ row }) => <ToneBadge tone={ROLE_META[row.original.role].tone}>{ROLE_META[row.original.role].label}</ToneBadge> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <ToneBadge tone={STATUS_TONE[row.original.status]} dot>{row.original.status}</ToneBadge> },
    { accessorKey: "lastActiveAt", header: "Last active", cell: ({ getValue }) => <span className="whitespace-nowrap text-xs text-muted-foreground">{formatRelative(getValue() as string)}</span> },
  ];

  const allPerms = Object.keys(PERMISSION_LABELS) as Permission[];

  return (
    <ContentContainer wide>
      <PageHeader title="Users" />
      <Card>
        <DataTable data={users} columns={columns} getRowId={(u) => u.id} loading={loading} onRowClick={setEditing} caption="Users" />
      </Card>

      <Collapsible title="What each role can do" hint={`${ROLES.length} roles`}>
        <ul className="mb-4 space-y-1.5 text-sm text-muted-foreground">
          {ROLES.map((r) => <li key={r}><span className="font-medium text-foreground">{ROLE_META[r].label}:</span> {ROLE_META[r].description}</li>)}
        </ul>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Permission</TableHead>
              {ROLES.map((r) => <TableHead key={r} className="text-center">{ROLE_META[r].label}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {allPerms.map((p) => (
              <TableRow key={p}>
                <TableCell className="text-xs">{PERMISSION_LABELS[p]}</TableCell>
                {ROLES.map((r) => (
                  <TableCell key={r} className="text-center">
                    {permissionsFor(r).includes(p) ? <Check className="mx-auto size-4 text-primary" aria-label="Allowed" /> : <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="Not allowed" />}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Collapsible>

      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent>
          {editing && (
            <>
              <SheetHeader>
                <SheetTitle>{editing.name}</SheetTitle>
                <SheetDescription>User details</SheetDescription>
              </SheetHeader>
              <UserEditor key={editing.id} user={editing} isSelf={editing.id === me?.id} onClose={() => setEditing(null)} />
            </>
          )}
        </SheetContent>
      </Sheet>
    </ContentContainer>
  );
}
