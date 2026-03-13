import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Save, MessageSquare, Bot, Users, Zap, HardDrive } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface Plan {
  id: number;
  name: string;
  monthly: number;
  yearly: number;
  trial: number;
  active: boolean;
  users: number;
  aiReplies: number;
  whatsapp: number;
  agents: number;
  storage: number;
  automations: number;
}

const initialPlans: Plan[] = [
  { id: 1, name: "Starter", monthly: 999, yearly: 9990, trial: 14, active: true, users: 89, aiReplies: 500, whatsapp: 2000, agents: 2, storage: 5, automations: 5 },
  { id: 2, name: "Pro", monthly: 2999, yearly: 29990, trial: 14, active: true, users: 312, aiReplies: 5000, whatsapp: 10000, agents: 5, storage: 10, automations: 25 },
  { id: 3, name: "Agency", monthly: 7999, yearly: 79990, trial: 7, active: true, users: 11, aiReplies: -1, whatsapp: -1, agents: 25, storage: 50, automations: -1 },
];

const emptyPlan = { name: "", monthly: 0, yearly: 0, trial: 14, aiReplies: 500, whatsapp: 1000, agents: 2, storage: 5, automations: 5 };

export default function AdminPlans() {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<Plan>>({});
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newPlan, setNewPlan] = useState(emptyPlan);
  const { toast } = useToast();

  const startEdit = (p: Plan) => {
    setEditingId(p.id);
    setEditData({ monthly: p.monthly, yearly: p.yearly, trial: p.trial, aiReplies: p.aiReplies, whatsapp: p.whatsapp, agents: p.agents, storage: p.storage, automations: p.automations });
  };

  const saveEdit = (id: number) => {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...editData } : p));
    setEditingId(null);
    toast({ title: "Plan updated", description: "Changes saved successfully." });
  };

  const confirmDelete = () => {
    if (deleteId !== null) {
      setPlans(prev => prev.filter(p => p.id !== deleteId));
      setDeleteId(null);
      toast({ title: "Plan deleted", description: "The plan has been removed." });
    }
  };

  const toggleActive = (id: number) => {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const createPlan = () => {
    if (!newPlan.name) return;
    const id = Math.max(0, ...plans.map(p => p.id)) + 1;
    setPlans(prev => [...prev, { ...newPlan, id, active: true, users: 0 }]);
    setNewPlan(emptyPlan);
    setCreateOpen(false);
    toast({ title: "Plan created", description: `${newPlan.name} plan has been added.` });
  };

  const isEditing = (id: number) => editingId === id;

  const limitItems = (p: Plan) => [
    { icon: Bot, label: "AI Replies", value: p.aiReplies, key: "aiReplies" as const },
    { icon: MessageSquare, label: "WhatsApp", value: p.whatsapp, key: "whatsapp" as const },
    { icon: Users, label: "Agents", value: p.agents, key: "agents" as const },
    { icon: Zap, label: "Automations", value: p.automations, key: "automations" as const },
    { icon: HardDrive, label: "Storage", value: p.storage, key: "storage" as const, suffix: "GB" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pricing Plans</h1>
          <p className="text-muted-foreground">Create and manage subscription plans. Only admins can modify pricing.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Plan</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {plans.map((p) => (
          <Card key={p.id} className="shadow-brand-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{p.name}</CardTitle>
                <div className="flex gap-1">
                  {isEditing(p.id) ? (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => saveEdit(p.id)}><Save className="h-4 w-4" /></Button>
                  ) : (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(p)}><Edit className="h-4 w-4" /></Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(p.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={p.active ? "default" : "secondary"}>{p.active ? "Active" : "Disabled"}</Badge>
                <span className="text-sm text-muted-foreground">{p.users} users</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Monthly (₹)</Label><Input value={isEditing(p.id) ? editData.monthly : p.monthly} disabled={!isEditing(p.id)} onChange={e => setEditData(d => ({ ...d, monthly: Number(e.target.value) }))} className="mt-1" /></div>
                <div><Label className="text-xs">Yearly (₹)</Label><Input value={isEditing(p.id) ? editData.yearly : p.yearly} disabled={!isEditing(p.id)} onChange={e => setEditData(d => ({ ...d, yearly: Number(e.target.value) }))} className="mt-1" /></div>
              </div>
              <div><Label className="text-xs">Trial Days</Label><Input value={isEditing(p.id) ? editData.trial : p.trial} disabled={!isEditing(p.id)} onChange={e => setEditData(d => ({ ...d, trial: Number(e.target.value) }))} className="mt-1" /></div>

              <div className="space-y-2">
                <p className="font-medium text-sm text-foreground">Limits</p>
                <div className="space-y-2">
                  {limitItems(p).map(item => (
                    <div key={item.key} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <item.icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      {isEditing(p.id) ? (
                        <Input className="w-20 h-7 text-xs" value={editData[item.key]} onChange={e => setEditData(d => ({ ...d, [item.key]: Number(e.target.value) }))} />
                      ) : (
                        <span className="font-medium text-foreground">{item.value === -1 ? "∞" : `${item.value}${item.suffix ? ` ${item.suffix}` : ""}`}</span>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Use -1 for unlimited</p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">Plan Active</span>
                <Switch checked={p.active} onCheckedChange={() => toggleActive(p.id)} />
              </div>
              {isEditing(p.id) && (
                <Button className="w-full" onClick={() => saveEdit(p.id)}>Save Changes</Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Plan</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this plan? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Plan Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Plan</DialogTitle>
            <DialogDescription>Fill in the details to create a new pricing plan.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Plan Name</Label><Input className="mt-1" value={newPlan.name} onChange={e => setNewPlan(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Enterprise" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Monthly Price (₹)</Label><Input className="mt-1" type="number" value={newPlan.monthly} onChange={e => setNewPlan(p => ({ ...p, monthly: Number(e.target.value) }))} /></div>
              <div><Label className="text-xs">Yearly Price (₹)</Label><Input className="mt-1" type="number" value={newPlan.yearly} onChange={e => setNewPlan(p => ({ ...p, yearly: Number(e.target.value) }))} /></div>
            </div>
            <div><Label className="text-xs">Trial Days</Label><Input className="mt-1" type="number" value={newPlan.trial} onChange={e => setNewPlan(p => ({ ...p, trial: Number(e.target.value) }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">AI Replies Limit</Label><Input className="mt-1" type="number" value={newPlan.aiReplies} onChange={e => setNewPlan(p => ({ ...p, aiReplies: Number(e.target.value) }))} /></div>
              <div><Label className="text-xs">WhatsApp Limit</Label><Input className="mt-1" type="number" value={newPlan.whatsapp} onChange={e => setNewPlan(p => ({ ...p, whatsapp: Number(e.target.value) }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Agents Limit</Label><Input className="mt-1" type="number" value={newPlan.agents} onChange={e => setNewPlan(p => ({ ...p, agents: Number(e.target.value) }))} /></div>
              <div><Label className="text-xs">Automations Limit</Label><Input className="mt-1" type="number" value={newPlan.automations} onChange={e => setNewPlan(p => ({ ...p, automations: Number(e.target.value) }))} /></div>
            </div>
            <div><Label className="text-xs">Storage Limit (GB)</Label><Input className="mt-1" type="number" value={newPlan.storage} onChange={e => setNewPlan(p => ({ ...p, storage: Number(e.target.value) }))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={createPlan}>Create Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
