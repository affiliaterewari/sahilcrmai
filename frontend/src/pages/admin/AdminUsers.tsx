import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import {
  Search, MoreHorizontal, Plus, Eye, Edit, Trash2, ShieldBan, ShieldAlert,
  KeyRound, LogIn, Activity, Phone, Bot, UserPlus, ArrowLeft, MessageSquare,
  Globe, Calendar, Mail, Building, CreditCard, Hash, Wifi, WifiOff
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

type UserStatus = "active" | "suspended" | "banned" | "trial" | "past_due";
type Plan = "Free" | "Starter" | "Pro" | "Enterprise";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  plan: Plan;
  status: UserStatus;
  leads: number;
  joined: string;
  whatsapp: string;
  whatsappConnected: boolean;
  aiAgents: AIAgent[];
  activityLogs: ActivityLog[];
  aiRepliesUsed: number;
  totalConversations: number;
}

interface AIAgent {
  name: string;
  platform: "WhatsApp" | "Website";
  status: "Active" | "Inactive";
  created: string;
}

interface ActivityLog {
  action: string;
  detail: string;
  timestamp: string;
}

const initialUsers: User[] = [
  {
    id: 1, name: "Sarah Johnson", email: "sarah@email.com", phone: "+1 555-0101", company: "Johnson Realty",
    plan: "Pro", status: "active", leads: 247, joined: "Jan 15, 2026",
    whatsapp: "+1 555-0101", whatsappConnected: true,
    aiAgents: [
      { name: "Lead Qualifier", platform: "WhatsApp", status: "Active", created: "Jan 20, 2026" },
      { name: "Website Bot", platform: "Website", status: "Active", created: "Feb 1, 2026" },
    ],
    activityLogs: [
      { action: "Login", detail: "Logged in from Chrome", timestamp: "Mar 5, 2026 09:15 AM" },
      { action: "AI Agent Created", detail: "Created 'Lead Qualifier'", timestamp: "Jan 20, 2026 02:30 PM" },
      { action: "WhatsApp Message", detail: "Sent 45 messages", timestamp: "Mar 4, 2026 11:00 AM" },
      { action: "API Usage", detail: "150 API calls", timestamp: "Mar 3, 2026 04:00 PM" },
    ],
    aiRepliesUsed: 1520, totalConversations: 340,
  },
  {
    id: 2, name: "Raj Mehta", email: "raj@email.com", phone: "+91 98765-43210", company: "Mehta Properties",
    plan: "Starter", status: "active", leads: 89, joined: "Feb 3, 2026",
    whatsapp: "+91 98765-43210", whatsappConnected: true,
    aiAgents: [
      { name: "Support Bot", platform: "Website", status: "Active", created: "Feb 10, 2026" },
    ],
    activityLogs: [
      { action: "Login", detail: "Logged in from Safari", timestamp: "Mar 5, 2026 10:00 AM" },
      { action: "Lead Added", detail: "Added 5 new leads", timestamp: "Mar 4, 2026 03:00 PM" },
    ],
    aiRepliesUsed: 320, totalConversations: 78,
  },
  {
    id: 3, name: "Anita Desai", email: "anita@email.com", phone: "+91 91234-56789", company: "Desai Group",
    plan: "Enterprise", status: "active", leads: 534, joined: "Dec 20, 2025",
    whatsapp: "+91 91234-56789", whatsappConnected: true,
    aiAgents: [
      { name: "Sales Agent", platform: "WhatsApp", status: "Active", created: "Dec 25, 2025" },
      { name: "Booking Bot", platform: "Website", status: "Active", created: "Jan 5, 2026" },
      { name: "Follow-up Agent", platform: "WhatsApp", status: "Inactive", created: "Feb 15, 2026" },
    ],
    activityLogs: [
      { action: "Login", detail: "Logged in from Firefox", timestamp: "Mar 6, 2026 08:00 AM" },
      { action: "WhatsApp Message", detail: "Sent 120 messages", timestamp: "Mar 5, 2026 06:00 PM" },
      { action: "API Usage", detail: "500 API calls", timestamp: "Mar 5, 2026 12:00 PM" },
    ],
    aiRepliesUsed: 4200, totalConversations: 890,
  },
  {
    id: 4, name: "Mike Chen", email: "mike@email.com", phone: "+1 555-0202", company: "Chen Real Estate",
    plan: "Pro", status: "past_due", leads: 156, joined: "Mar 1, 2026",
    whatsapp: "", whatsappConnected: false,
    aiAgents: [],
    activityLogs: [
      { action: "Login", detail: "Logged in from Edge", timestamp: "Mar 2, 2026 01:00 PM" },
    ],
    aiRepliesUsed: 85, totalConversations: 20,
  },
  {
    id: 5, name: "Lisa Wang", email: "lisa@email.com", phone: "+1 555-0303", company: "Wang Properties",
    plan: "Free", status: "trial", leads: 23, joined: "Feb 25, 2026",
    whatsapp: "+1 555-0303", whatsappConnected: false,
    aiAgents: [
      { name: "Demo Bot", platform: "Website", status: "Inactive", created: "Feb 26, 2026" },
    ],
    activityLogs: [
      { action: "Login", detail: "Logged in from Chrome", timestamp: "Mar 1, 2026 09:00 AM" },
      { action: "AI Agent Created", detail: "Created 'Demo Bot'", timestamp: "Feb 26, 2026 04:00 PM" },
    ],
    aiRepliesUsed: 15, totalConversations: 5,
  },
];

const statusColors: Record<UserStatus, string> = {
  active: "bg-success/10 text-success border-success/20",
  trial: "bg-info/10 text-info border-info/20",
  past_due: "bg-warning/10 text-warning border-warning/20",
  suspended: "bg-warning/10 text-warning border-warning/20",
  banned: "bg-destructive/10 text-destructive border-destructive/20",
};

const plans: Plan[] = ["Free", "Starter", "Pro", "Enterprise"];

export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [filterPlan, setFilterPlan] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Modals
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [changePlanOpen, setChangePlanOpen] = useState(false);
  const [resetPwOpen, setResetPwOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [banOpen, setBanOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", company: "", plan: "Free" as Plan });
  // Create form
  const [createForm, setCreateForm] = useState({ name: "", email: "", phone: "", password: "", plan: "Free" as Plan, businessType: "" });
  // Plan change
  const [newPlan, setNewPlan] = useState<Plan>("Free");

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchPlan = filterPlan === "all" || u.plan === filterPlan;
      const matchStatus = filterStatus === "all" || u.status === filterStatus;
      return matchSearch && matchPlan && matchStatus;
    });
  }, [users, search, filterPlan, filterStatus]);

  const simulate = (cb: () => void) => {
    setSaving(true);
    setTimeout(() => { cb(); setSaving(false); }, 600);
  };

  const openEdit = (u: User) => {
    setSelectedUser(u);
    setEditForm({ name: u.name, email: u.email, phone: u.phone, company: u.company, plan: u.plan });
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!editForm.name || !editForm.email) return toast({ title: "Validation Error", description: "Name and Email are required.", variant: "destructive" });
    simulate(() => {
      setUsers((prev) => prev.map((u) => u.id === selectedUser!.id ? { ...u, ...editForm } : u));
      setEditOpen(false);
      toast({ title: "User Updated", description: `${editForm.name}'s details have been updated.` });
    });
  };

  const saveCreate = () => {
    if (!createForm.name || !createForm.email || !createForm.password) return toast({ title: "Validation Error", description: "Name, Email and Password are required.", variant: "destructive" });
    simulate(() => {
      const newUser: User = {
        id: Date.now(), name: createForm.name, email: createForm.email, phone: createForm.phone,
        company: "", plan: createForm.plan, status: "active", leads: 0, joined: "Mar 6, 2026",
        whatsapp: "", whatsappConnected: false, aiAgents: [], activityLogs: [
          { action: "Account Created", detail: "Admin created account", timestamp: "Mar 6, 2026 12:00 PM" }
        ], aiRepliesUsed: 0, totalConversations: 0,
      };
      setUsers((prev) => [newUser, ...prev]);
      setCreateOpen(false);
      setCreateForm({ name: "", email: "", phone: "", password: "", plan: "Free", businessType: "" });
      toast({ title: "User Created", description: `${newUser.name} has been added.` });
    });
  };

  const changePlan = () => {
    simulate(() => {
      setUsers((prev) => prev.map((u) => u.id === selectedUser!.id ? { ...u, plan: newPlan } : u));
      setChangePlanOpen(false);
      toast({ title: "Plan Changed", description: `${selectedUser!.name} is now on the ${newPlan} plan.` });
    });
  };

  const setStatus = (status: UserStatus, label: string) => {
    simulate(() => {
      setUsers((prev) => prev.map((u) => u.id === selectedUser!.id ? { ...u, status } : u));
      setSuspendOpen(false); setBanOpen(false);
      toast({ title: `User ${label}`, description: `${selectedUser!.name} has been ${label.toLowerCase()}.` });
    });
  };

  const resetPassword = () => {
    simulate(() => {
      setResetPwOpen(false);
      toast({ title: "Password Reset", description: `Password reset email sent to ${selectedUser!.email}.` });
    });
  };

  const deleteUser = () => {
    simulate(() => {
      setUsers((prev) => prev.filter((u) => u.id !== selectedUser!.id));
      setDeleteOpen(false);
      setViewOpen(false);
      toast({ title: "User Deleted", description: `${selectedUser!.name}'s account has been deleted.` });
    });
  };

  const loginAsUser = (u: User) => {
    toast({ title: "Logged in as User", description: `Simulating login as ${u.name}. Redirecting to user dashboard...` });
    setTimeout(() => navigate("/dashboard"), 800);
  };

  // ──── PROFILE VIEW ────
  const ProfileView = ({ user }: { user: User }) => (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => setViewOpen(false)} className="mb-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Users
      </Button>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
          {user.name.charAt(0)}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="flex gap-2 mt-1">
            <Badge variant="secondary">{user.plan}</Badge>
            <Badge variant="outline" className={statusColors[user.status]}>{user.status}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(user)}><Edit className="h-3.5 w-3.5 mr-1" /> Edit</Button>
          <Button size="sm" variant="outline" onClick={() => { setSelectedUser(user); setNewPlan(user.plan); setChangePlanOpen(true); }}><CreditCard className="h-3.5 w-3.5 mr-1" /> Change Plan</Button>
          <Button size="sm" variant="outline" onClick={() => loginAsUser(user)}><LogIn className="h-3.5 w-3.5 mr-1" /> Login as User</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button size="sm" variant="outline"><MoreHorizontal className="h-3.5 w-3.5" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => { setSelectedUser(user); setResetPwOpen(true); }}><KeyRound className="h-4 w-4 mr-2" /> Reset Password</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedUser(user); setSuspendOpen(true); }}><ShieldAlert className="h-4 w-4 mr-2" /> Suspend</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedUser(user); setBanOpen(true); }}><ShieldBan className="h-4 w-4 mr-2" /> Ban</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedUser(user); setDeleteOpen(true); }}><Trash2 className="h-4 w-4 mr-2" /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="agents">AI Agents</TabsTrigger>
          <TabsTrigger value="activity">Activity Logs</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Leads", value: user.leads, icon: Hash },
              { label: "AI Replies Used", value: user.aiRepliesUsed, icon: Bot },
              { label: "Conversations", value: user.totalConversations, icon: MessageSquare },
              { label: "AI Agents", value: user.aiAgents.length, icon: Globe },
            ].map((s) => (
              <Card key={s.label} className="shadow-brand-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center"><s.icon className="h-5 w-5 text-primary" /></div>
                  <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-lg font-bold text-foreground">{s.value}</p></div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="shadow-brand-sm">
            <CardHeader><CardTitle className="text-base">User Details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[
                { icon: Mail, label: "Email", value: user.email },
                { icon: Phone, label: "Phone", value: user.phone || "—" },
                { icon: Building, label: "Company", value: user.company || "—" },
                { icon: Calendar, label: "Joined", value: user.joined },
                { icon: CreditCard, label: "Plan", value: user.plan },
                { icon: Activity, label: "Status", value: user.status },
              ].map((d) => (
                <div key={d.label} className="flex items-center gap-2">
                  <d.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{d.label}:</span>
                  <span className="text-foreground font-medium">{d.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agents" className="mt-4">
          <Card className="shadow-brand-sm">
            <CardContent className="p-0">
              {user.aiAgents.length === 0 ? (
                <p className="p-6 text-center text-muted-foreground">No AI agents created.</p>
              ) : (
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Agent Name</TableHead><TableHead>Platform</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {user.aiAgents.map((a, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-foreground">{a.name}</TableCell>
                        <TableCell><Badge variant="secondary">{a.platform}</Badge></TableCell>
                        <TableCell><Badge variant="outline" className={a.status === "Active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}>{a.status}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{a.created}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <Card className="shadow-brand-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Action</TableHead><TableHead>Detail</TableHead><TableHead>Timestamp</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {user.activityLogs.map((l, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-foreground">{l.action}</TableCell>
                      <TableCell className="text-muted-foreground">{l.detail}</TableCell>
                      <TableCell className="text-muted-foreground">{l.timestamp}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="whatsapp" className="mt-4">
          <Card className="shadow-brand-sm">
            <CardContent className="p-6 flex items-center gap-4">
              {user.whatsappConnected ? (
                <><Wifi className="h-6 w-6 text-success" /><div><p className="font-medium text-foreground">{user.whatsapp}</p><p className="text-sm text-success">Connected</p></div></>
              ) : (
                <><WifiOff className="h-6 w-6 text-muted-foreground" /><div><p className="font-medium text-foreground">No WhatsApp Connected</p><p className="text-sm text-muted-foreground">Not Connected</p></div></>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );

  // ──── DIALOGS (inline to prevent remounting) ────
  const dialogs = (
    <>
      {/* Edit User */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit User</DialogTitle><DialogDescription>Update user information.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name</Label><Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></div>
            <div><Label>Phone</Label><Input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} /></div>
            <div><Label>Company</Label><Input value={editForm.company} onChange={(e) => setEditForm({ ...editForm, company: e.target.value })} /></div>
            <div><Label>Plan</Label>
              <Select value={editForm.plan} onValueChange={(v) => setEditForm({ ...editForm, plan: v as Plan })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{plans.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={saveEdit} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New User</DialogTitle><DialogDescription>Add a new user to the platform.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name *</Label><Input value={createForm.name} onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))} /></div>
            <div><Label>Email *</Label><Input type="email" value={createForm.email} onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))} /></div>
            <div><Label>Phone</Label><Input value={createForm.phone} onChange={(e) => setCreateForm((prev) => ({ ...prev, phone: e.target.value }))} /></div>
            <div><Label>Password *</Label><Input type="password" value={createForm.password} onChange={(e) => setCreateForm((prev) => ({ ...prev, password: e.target.value }))} /></div>
            <div><Label>Plan</Label>
              <Select value={createForm.plan} onValueChange={(v) => setCreateForm((prev) => ({ ...prev, plan: v as Plan }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{plans.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Business Type</Label>
              <Select value={createForm.businessType} onValueChange={(v) => setCreateForm((prev) => ({ ...prev, businessType: v }))}>
                <SelectTrigger><SelectValue placeholder="Select business type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Real Estate">Real Estate</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="E-commerce">E-commerce</SelectItem>
                  <SelectItem value="Marketing Agency">Marketing Agency</SelectItem>
                  <SelectItem value="Salon / Beauty">Salon / Beauty</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Restaurant">Restaurant</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={saveCreate} disabled={saving}>{saving ? "Creating..." : "Create User"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Plan */}
      <Dialog open={changePlanOpen} onOpenChange={setChangePlanOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change Plan</DialogTitle><DialogDescription>Select a new plan for {selectedUser?.name}.</DialogDescription></DialogHeader>
          <Select value={newPlan} onValueChange={(v) => setNewPlan(v as Plan)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{plans.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
          <DialogFooter><Button onClick={changePlan} disabled={saving}>{saving ? "Saving..." : "Update Plan"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password */}
      <AlertDialog open={resetPwOpen} onOpenChange={setResetPwOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Reset Password</AlertDialogTitle><AlertDialogDescription>Send a password reset email to {selectedUser?.email}?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={resetPassword} disabled={saving}>{saving ? "Sending..." : "Reset Password"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Suspend */}
      <AlertDialog open={suspendOpen} onOpenChange={setSuspendOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Suspend User</AlertDialogTitle><AlertDialogDescription>Are you sure you want to suspend {selectedUser?.name}? They will lose access to their account.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => setStatus("suspended", "Suspended")} disabled={saving}>{saving ? "Suspending..." : "Suspend User"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Ban */}
      <AlertDialog open={banOpen} onOpenChange={setBanOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Ban User</AlertDialogTitle><AlertDialogDescription>Are you sure you want to ban {selectedUser?.name}? This action is severe.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => setStatus("banned", "Banned")} disabled={saving}>{saving ? "Banning..." : "Ban User"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete User Account</AlertDialogTitle><AlertDialogDescription>This will permanently delete {selectedUser?.name}'s account and all associated data. This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={deleteUser} disabled={saving}>{saving ? "Deleting..." : "Delete Account"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );

  // ──── MAIN VIEW ────
  if (viewOpen && selectedUser) {
    return (
      <div className="animate-fade-in">
        <ProfileView user={selectedUser} />
        {dialogs}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground">Manage platform users and subscriptions.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><UserPlus className="h-4 w-4 mr-1" /> Create User</Button>
      </div>

      <Card className="shadow-brand-sm">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or email..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={filterPlan} onValueChange={setFilterPlan}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Plan" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Plans</SelectItem>
              {plans.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="trial">Trial</SelectItem>
              <SelectItem value="past_due">Past Due</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="banned">Banned</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Leads</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found.</TableCell></TableRow>
              ) : filtered.map((u) => (
                <TableRow key={u.id} className="cursor-pointer" onClick={() => { setSelectedUser(u); setViewOpen(true); }}>
                  <TableCell>
                    <p className="font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </TableCell>
                  <TableCell><Badge variant="secondary">{u.plan}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className={statusColors[u.status]}>{u.status}</Badge></TableCell>
                  <TableCell className="text-foreground">{u.leads}</TableCell>
                  <TableCell className="text-muted-foreground">{u.joined}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem onClick={() => { setSelectedUser(u); setViewOpen(true); }}><Eye className="h-4 w-4 mr-2" /> View Profile</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(u)}><Edit className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedUser(u); setNewPlan(u.plan); setChangePlanOpen(true); }}><CreditCard className="h-4 w-4 mr-2" /> Change Plan</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => loginAsUser(u)}><LogIn className="h-4 w-4 mr-2" /> Login as User</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => { setSelectedUser(u); setResetPwOpen(true); }}><KeyRound className="h-4 w-4 mr-2" /> Reset Password</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedUser(u); setSuspendOpen(true); }}><ShieldAlert className="h-4 w-4 mr-2" /> Suspend</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedUser(u); setBanOpen(true); }}><ShieldBan className="h-4 w-4 mr-2" /> Ban</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedUser(u); setDeleteOpen(true); }}><Trash2 className="h-4 w-4 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {dialogs}
    </div>
  );
}
