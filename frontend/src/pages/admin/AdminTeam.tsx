import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Users, UserCheck, Headphones, Briefcase, Plus, MoreVertical,
  Search, Shield,
} from "lucide-react";

const ALL_PERMISSIONS = [
  "Refund Payments",
  "View Payments",
  "Manage Plans",
  "Manage Users",
  "Reply to Support Messages",
  "Close Support Tickets",
  "View Analytics",
  "Export Reports",
  "Send Announcements",
  "Suspend Accounts",
] as const;

type Permission = (typeof ALL_PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  Admin: [...ALL_PERMISSIONS],
  Manager: ["Manage Users", "View Analytics", "View Payments", "Export Reports"],
  "Support Agent": ["Reply to Support Messages", "Close Support Tickets", "Manage Users"],
  Finance: ["View Payments", "Refund Payments", "Export Reports"],
  Viewer: ["View Analytics"],
};

const ROLES = ["Admin", "Manager", "Support Agent", "Finance", "Viewer"];
const DEPARTMENTS = ["Support", "Finance", "Sales", "Technical", "Operations"];

type MemberStatus = "Active" | "Invited" | "Inactive" | "Suspended";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: MemberStatus;
  permissions: Permission[];
}

const initialMembers: TeamMember[] = [
  { id: "1", name: "Raj Mehta", email: "raj@company.com", role: "Support Agent", department: "Support", status: "Active", permissions: ["Reply to Support Messages", "Close Support Tickets", "Manage Users"] },
  { id: "2", name: "Sarah Johnson", email: "sarah@company.com", role: "Admin", department: "Operations", status: "Active", permissions: [...ALL_PERMISSIONS] },
  { id: "3", name: "Anita Desai", email: "anita@company.com", role: "Manager", department: "Sales", status: "Active", permissions: ["Manage Users", "View Analytics", "View Payments", "Export Reports"] },
  { id: "4", name: "Vikram Singh", email: "vikram@company.com", role: "Finance", department: "Finance", status: "Active", permissions: ["View Payments", "Refund Payments", "Export Reports"] },
  { id: "5", name: "Priya Sharma", email: "priya@company.com", role: "Support Agent", department: "Support", status: "Active", permissions: ["Reply to Support Messages", "Close Support Tickets", "Manage Users"] },
  { id: "6", name: "Karan Patel", email: "karan@company.com", role: "Viewer", department: "Technical", status: "Invited", permissions: ["View Analytics"] },
  { id: "7", name: "Meera Joshi", email: "meera@company.com", role: "Manager", department: "Operations", status: "Active", permissions: ["Manage Users", "View Analytics", "View Payments", "Export Reports"] },
  { id: "8", name: "Arjun Nair", email: "arjun@company.com", role: "Support Agent", department: "Support", status: "Inactive", permissions: ["Reply to Support Messages", "Close Support Tickets"] },
  { id: "9", name: "Divya Reddy", email: "divya@company.com", role: "Finance", department: "Finance", status: "Active", permissions: ["View Payments", "Refund Payments", "Export Reports"] },
  { id: "10", name: "Rahul Gupta", email: "rahul@company.com", role: "Admin", department: "Operations", status: "Active", permissions: [...ALL_PERMISSIONS] },
  { id: "11", name: "Neha Kapoor", email: "neha@company.com", role: "Viewer", department: "Sales", status: "Suspended", permissions: ["View Analytics"] },
  { id: "12", name: "Amit Verma", email: "amit@company.com", role: "Support Agent", department: "Support", status: "Active", permissions: ["Reply to Support Messages", "Close Support Tickets", "Manage Users"] },
];

const statusBadgeVariant = (status: MemberStatus) => {
  switch (status) {
    case "Active": return "default";
    case "Invited": return "secondary";
    case "Inactive": return "outline";
    case "Suspended": return "destructive";
  }
};

export default function AdminTeam() {
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [detailMember, setDetailMember] = useState<TeamMember | null>(null);

  // Invite form state
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [invPassword, setInvPassword] = useState("");
  const [invRole, setInvRole] = useState("");
  const [invDept, setInvDept] = useState("");
  const [invPerms, setInvPerms] = useState<Permission[]>([]);

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.role.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: members.length,
    active: members.filter((m) => m.status === "Active").length,
    support: members.filter((m) => m.role === "Support Agent").length,
    managers: members.filter((m) => m.role === "Manager").length,
  };

  const handleRoleChange = (role: string) => {
    setInvRole(role);
    setInvPerms((ROLE_PERMISSIONS[role] || []) as Permission[]);
  };

  const togglePerm = (perm: Permission) => {
    setInvPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleInvite = () => {
    if (!invName || !invEmail || !invRole || !invDept) {
      toast.error("Please fill all fields");
      return;
    }
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: invName,
      email: invEmail,
      role: invRole,
      department: invDept,
      status: "Invited",
      permissions: invPerms,
    };
    setMembers((prev) => [...prev, newMember]);
    toast.success(`Invite sent to ${invName}`);
    resetInviteForm();
    setInviteOpen(false);
  };

  const resetInviteForm = () => {
    setInvName(""); setInvEmail(""); setInvPassword(""); setInvRole(""); setInvDept(""); setInvPerms([]);
  };

  const handleAction = (action: string, member: TeamMember) => {
    switch (action) {
      case "suspend":
        setMembers((prev) => prev.map((m) => m.id === member.id ? { ...m, status: "Suspended" as MemberStatus } : m));
        toast.success(`${member.name} has been suspended`);
        break;
      case "activate":
        setMembers((prev) => prev.map((m) => m.id === member.id ? { ...m, status: "Active" as MemberStatus } : m));
        toast.success(`${member.name} has been activated`);
        break;
      case "remove":
        setMembers((prev) => prev.filter((m) => m.id !== member.id));
        toast.success(`${member.name} has been removed`);
        break;
      case "resend":
        toast.success(`Invite resent to ${member.email}`);
        break;
      default:
        toast.info(`${action} for ${member.name} (mock)`);
    }
  };

  const permissionLabel = (allowed: boolean) =>
    allowed
      ? <Badge variant="default" className="text-xs">Allowed</Badge>
      : <Badge variant="outline" className="text-xs text-muted-foreground">Not Allowed</Badge>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team Management</h1>
          <p className="text-muted-foreground text-sm">Manage internal staff, roles, and permissions</p>
        </div>
        <Button onClick={() => { resetInviteForm(); setInviteOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Invite Member
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Team Members", value: stats.total, icon: Users, color: "text-primary" },
          { label: "Active Members", value: stats.active, icon: UserCheck, color: "text-primary" },
          { label: "Support Agents", value: stats.support, icon: Headphones, color: "text-primary" },
          { label: "Managers", value: stats.managers, icon: Briefcase, color: "text-primary" },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Permissions</TableHead>
                  <TableHead className="w-[50px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((member) => (
                  <TableRow
                    key={member.id}
                    className="cursor-pointer"
                    onClick={() => setDetailMember(member)}
                  >
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{member.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        <Shield className="h-3 w-3 mr-1" />{member.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{member.department}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeVariant(member.status)} className="text-xs">
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {member.permissions.length === ALL_PERMISSIONS.length
                        ? "Full Access"
                        : `${member.permissions.length} permissions`}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleAction("edit", member)}>Edit Member</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleAction("change-role", member)}>Change Role</DropdownMenuItem>
                          {member.status !== "Suspended" && (
                            <DropdownMenuItem onClick={() => handleAction("suspend", member)} className="text-destructive">Suspend Member</DropdownMenuItem>
                          )}
                          {member.status !== "Active" && (
                            <DropdownMenuItem onClick={() => handleAction("activate", member)}>Activate Member</DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleAction("remove", member)} className="text-destructive">Remove Member</DropdownMenuItem>
                          {member.status === "Invited" && (
                            <DropdownMenuItem onClick={() => handleAction("resend", member)}>Resend Invite</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No team members found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="e.g. Raj Mehta" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={invEmail} onChange={(e) => setInvEmail(e.target.value)} placeholder="raj@company.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={invPassword} onChange={(e) => setInvPassword(e.target.value)} placeholder="Set initial password" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={invRole} onValueChange={handleRoleChange}>
                  <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={invDept} onValueChange={setInvDept}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Permissions */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Permissions</Label>
              <div className="space-y-2">
                {ALL_PERMISSIONS.map((perm) => (
                  <div key={perm} className="flex items-center justify-between py-1.5 px-3 rounded-md border">
                    <span className="text-sm">{perm}</span>
                    <Switch
                      checked={invPerms.includes(perm)}
                      onCheckedChange={() => togglePerm(perm)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite}>Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Member Detail Modal */}
      <Dialog open={!!detailMember} onOpenChange={() => setDetailMember(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Member Details</DialogTitle>
          </DialogHeader>
          {detailMember && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Name</span>
                  <span className="font-medium">{detailMember.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Role</span>
                  <Badge variant="outline"><Shield className="h-3 w-3 mr-1" />{detailMember.role}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Department</span>
                  <span className="text-sm">{detailMember.department}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant={statusBadgeVariant(detailMember.status)} className="text-xs">{detailMember.status}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-base font-semibold">Permissions</Label>
                <div className="space-y-1.5">
                  {ALL_PERMISSIONS.map((perm) => (
                    <div key={perm} className="flex items-center justify-between py-1.5 px-3 rounded-md border">
                      <span className="text-sm">{perm}</span>
                      {permissionLabel(detailMember.permissions.includes(perm))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
