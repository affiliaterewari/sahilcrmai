import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { Shield, Plus, Edit, Trash2, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const permissionsList = ["Dashboard", "Users", "Leads", "Payments", "Plans", "Templates", "Integrations", "Analytics", "Settings"];

interface Role {
  id: number;
  name: string;
  description: string;
  users: number;
  permissions: Record<string, boolean>;
}

const initialRoles: Role[] = [
  { id: 1, name: "Admin", description: "Full platform access", users: 3, permissions: Object.fromEntries(permissionsList.map((p) => [p, true])) },
  { id: 2, name: "Manager", description: "Manage users, leads and payments", users: 5, permissions: { Dashboard: true, Users: true, Leads: true, Payments: true, Plans: false, Templates: true, Integrations: false, Analytics: true, Settings: false } },
  { id: 3, name: "Support", description: "Handle support tickets and user issues", users: 8, permissions: { Dashboard: true, Users: true, Leads: true, Payments: false, Plans: false, Templates: false, Integrations: false, Analytics: false, Settings: false } },
  { id: 4, name: "Sales", description: "Manage leads and campaigns", users: 12, permissions: { Dashboard: true, Users: false, Leads: true, Payments: false, Plans: false, Templates: true, Integrations: false, Analytics: true, Settings: false } },
  { id: 5, name: "Viewer", description: "Read-only access to dashboard", users: 6, permissions: { Dashboard: true, Users: false, Leads: false, Payments: false, Plans: false, Templates: false, Integrations: false, Analytics: true, Settings: false } },
];

export default function AdminRoles() {
  const [roles, setRoles] = useState(initialRoles);
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [permOpen, setPermOpen] = useState(false);
  const [permRole, setPermRole] = useState<Role | null>(null);

  const openCreate = () => {
    setEditRole({ id: Date.now(), name: "", description: "", users: 0, permissions: Object.fromEntries(permissionsList.map((p) => [p, false])) });
    setEditOpen(true);
  };

  const saveRole = () => {
    if (!editRole) return;
    setRoles((prev) => {
      const exists = prev.find((r) => r.id === editRole.id);
      return exists ? prev.map((r) => (r.id === editRole.id ? editRole : r)) : [...prev, editRole];
    });
    setEditOpen(false);
    toast({ title: "Role Saved" });
  };

  const deleteRole = () => {
    setRoles((prev) => prev.filter((r) => r.id !== deleteId));
    setDeleteId(null);
    toast({ title: "Role Deleted" });
  };

  const openPermissions = (role: Role) => {
    setPermRole({ ...role });
    setPermOpen(true);
  };

  const savePermissions = () => {
    if (!permRole) return;
    setRoles((prev) => prev.map((r) => (r.id === permRole.id ? permRole : r)));
    setPermOpen(false);
    toast({ title: "Permissions Updated" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Roles & Permissions</h1>
          <p className="text-muted-foreground">Manage user roles and access control</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Create Role</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Shield className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{roles.length}</p><p className="text-xs text-muted-foreground">Total Roles</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Users className="h-8 w-8 text-success" /><div><p className="text-2xl font-bold">{roles.reduce((s, r) => s + r.users, 0)}</p><p className="text-xs text-muted-foreground">Total Assigned Users</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Shield className="h-8 w-8 text-orange-500" /><div><p className="text-2xl font-bold">{permissionsList.length}</p><p className="text-xs text-muted-foreground">Permission Modules</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Roles</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Description</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium">{role.name}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{role.description}</TableCell>
                    <TableCell><Badge variant="outline">{role.users}</Badge></TableCell>
                    <TableCell>
                      <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => openPermissions(role)}>
                        {Object.values(role.permissions).filter(Boolean).length}/{permissionsList.length}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setEditRole({ ...role }); setEditOpen(true); }}><Edit className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openPermissions(role)}><Shield className="h-4 w-4 mr-2" />Permissions</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(role.id)}><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit/Create Role Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editRole?.name ? "Edit Role" : "Create Role"}</DialogTitle>
            <DialogDescription>Define role name and description</DialogDescription>
          </DialogHeader>
          {editRole && (
            <div className="space-y-4">
              <div><Label>Role Name</Label><Input value={editRole.name} onChange={(e) => setEditRole({ ...editRole, name: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea value={editRole.description} onChange={(e) => setEditRole({ ...editRole, description: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter><Button onClick={saveRole}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permissions Dialog */}
      <Dialog open={permOpen} onOpenChange={setPermOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Permissions – {permRole?.name}</DialogTitle>
            <DialogDescription>Toggle module access for this role</DialogDescription>
          </DialogHeader>
          {permRole && (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {permissionsList.map((perm) => (
                <div key={perm} className="flex items-center justify-between py-2 border-b last:border-0">
                  <Label>{perm}</Label>
                  <Switch checked={permRole.permissions[perm] || false} onCheckedChange={(checked) => setPermRole({ ...permRole, permissions: { ...permRole.permissions, [perm]: checked } })} />
                </div>
              ))}
            </div>
          )}
          <DialogFooter><Button onClick={savePermissions}>Save Permissions</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role?</AlertDialogTitle>
            <AlertDialogDescription>This will remove the role and its permissions.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteRole}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
