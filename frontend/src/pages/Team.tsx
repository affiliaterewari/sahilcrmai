import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { UserPlus, MoreHorizontal, Mail, Clock, MessageSquare, Send } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { useTeam } from "@/contexts/TeamContext";

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-green-500/15 text-green-700 border-green-500/30" },
  invited: { label: "Invited", className: "bg-blue-500/15 text-blue-700 border-blue-500/30" },
  inactive: { label: "Inactive", className: "bg-muted text-muted-foreground border-border" },
  suspended: { label: "Suspended", className: "bg-destructive/15 text-destructive border-destructive/30" },
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

export default function Team() {
  const { members, setMembers, refreshMembers } = useTeam();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "Agent", department: "Sales", inboxAccess: "All Conversations" });

  // Edit member state
  const [editOpen, setEditOpen] = useState(false);
  const [editMember, setEditMember] = useState<{ email: string; role: string; department: string; inboxAccess: string } | null>(null);

  const handleInvite = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "Validation Error", description: "Name and Email are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/team/invite`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          department: form.department,
          inbox_access: form.inboxAccess,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await refreshMembers();
        setOpen(false);
        setForm({ name: "", email: "", role: "Agent", department: "Sales", inboxAccess: "All Conversations" });
        toast({ title: "Invitation Sent", description: `${form.name} has been invited as ${form.role}.` });
      } else {
        toast({ title: "Error", description: data.message || "Could not send invite.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Invite error:", e);
      toast({ title: "Error", description: "Could not send invite.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleResendInvite = (member: { name: string }) => {
    toast({ title: "Invite Resent", description: `Invite sent again to ${member.name}.` });
  };

  const handleOpenEdit = (m: typeof members[0]) => {
    setEditMember({ email: m.email, role: m.role, department: m.department, inboxAccess: m.inboxAccess });
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editMember) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setMembers((prev) => prev.map((m) => m.email === editMember.email ? { ...m, role: editMember.role, department: editMember.department, inboxAccess: editMember.inboxAccess } : m));
    setSaving(false);
    setEditOpen(false);
    toast({ title: "Member Updated", description: "Member details have been updated." });
  };

  const handleAction = (action: string, member: typeof members[0]) => {
    switch (action) {
      case "edit":
        handleOpenEdit(member);
        break;
      case "suspend":
        setMembers((prev) => prev.map((m) => m.email === member.email ? { ...m, status: "suspended" as const } : m));
        toast({ title: "Member Suspended", description: `${member.name} has been suspended.` });
        break;
      case "activate":
        setMembers((prev) => prev.map((m) => m.email === member.email ? { ...m, status: "active" as const } : m));
        toast({ title: "Member Activated", description: `${member.name} is now active.` });
        break;
      case "resend":
        handleResendInvite(member);
        break;
      case "remove":
        setMembers((prev) => prev.filter((m) => m.email !== member.email));
        toast({ title: "Member Removed", description: `${member.name} has been removed. Their leads are now unassigned.` });
        break;
    }
  };

  const topAgents = members.filter((m) => m.role === "Agent" && m.conversationsHandled);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team</h1>
          <p className="text-muted-foreground">Manage your team members and permissions.</p>
        </div>
        <Button onClick={() => setOpen(true)}><UserPlus className="h-4 w-4 mr-2" />Invite Member</Button>
      </div>

      {topAgents.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topAgents.map((agent) => (
            <Card key={agent.email} className="shadow-brand-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Agent Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">{agent.name.charAt(0)}</div>
                  <span className="font-medium text-foreground">{agent.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Handled</p>
                      <p className="font-semibold text-foreground">{agent.conversationsHandled}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Avg Time</p>
                      <p className="font-semibold text-foreground">{agent.avgResponseTime} min</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {members.map((m) => (
          <Card key={m.id ?? m.email} className="shadow-brand-sm">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium shrink-0">
                {m.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-foreground">{m.name}</span>
                  <Badge variant="outline">{m.role}</Badge>
                  <Badge variant="outline" className={statusConfig[m.status].className}>
                    {statusConfig[m.status].label}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-1 truncate"><Mail className="h-3 w-3 shrink-0" />{m.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{m.department} · {m.inboxAccess}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {m.status === "invited" && (
                  <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => handleResendInvite(m)}>
                    <Send className="h-3 w-3 mr-1" />Resend
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleAction("edit", m)}>Edit Member</DropdownMenuItem>
                    {m.status !== "suspended" && <DropdownMenuItem onClick={() => handleAction("suspend", m)}>Suspend Member</DropdownMenuItem>}
                    {m.status !== "active" && <DropdownMenuItem onClick={() => handleAction("activate", m)}>Activate Member</DropdownMenuItem>}
                    {m.status === "invited" && <DropdownMenuItem onClick={() => handleAction("resend", m)}>Resend Invite</DropdownMenuItem>}
                    <DropdownMenuItem className="text-destructive" onClick={() => handleAction("remove", m)}>Remove Member</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Invite Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invite Member</DialogTitle>
            <DialogDescription>Add a new team member by filling in the details below.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Name <span className="text-destructive">*</span></Label>
              <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email <span className="text-destructive">*</span></Label>
              <Input type="email" placeholder="email@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="Agent">Agent</SelectItem>
                  <SelectItem value="Viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Support">Support</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label>Inbox Access</Label>
              <RadioGroup value={form.inboxAccess} onValueChange={(v) => setForm({ ...form, inboxAccess: v })} className="space-y-2">
                {["All Conversations", "Assigned Conversations", "Department Conversations"].map((opt) => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt} className="font-normal cursor-pointer">{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite} disabled={saving}>{saving ? "Sending..." : "Send Invite"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
            <DialogDescription>Update the member's role, department, and inbox access.</DialogDescription>
          </DialogHeader>
          {editMember && (
            <div className="grid gap-4 py-2">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={editMember.role} onValueChange={(v) => setEditMember({ ...editMember, role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Agent">Agent</SelectItem>
                    <SelectItem value="Viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={editMember.department} onValueChange={(v) => setEditMember({ ...editMember, department: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="Support">Support</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>Inbox Access</Label>
                <RadioGroup value={editMember.inboxAccess} onValueChange={(v) => setEditMember({ ...editMember, inboxAccess: v })} className="space-y-2">
                  {["All Conversations", "Assigned Conversations", "Department Conversations"].map((opt) => (
                    <div key={opt} className="flex items-center space-x-2">
                      <RadioGroupItem value={opt} id={`edit-${opt}`} />
                      <Label htmlFor={`edit-${opt}`} className="font-normal cursor-pointer">{opt}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
