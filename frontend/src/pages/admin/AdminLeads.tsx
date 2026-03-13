import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { Search, Eye, Edit, Trash2, Users, UserPlus, UserCheck, TrendingUp } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

type LeadStatus = "new" | "contacted" | "qualified" | "converted";
type LeadSource = "whatsapp" | "instagram" | "website" | "manual";

interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string;
  source: LeadSource;
  assignedAgent: string;
  status: LeadStatus;
  createdDate: string;
  notes: string;
  conversations: { date: string; message: string; sender: string }[];
}

const mockLeads: Lead[] = [
  { id: 1, name: "Rahul Sharma", phone: "+91 98765 43210", email: "rahul@email.com", source: "whatsapp", assignedAgent: "AI Bot", status: "new", createdDate: "2026-03-08", notes: "Interested in 3BHK", conversations: [{ date: "2026-03-08 10:30", message: "Hi, I want to know about 3BHK flats", sender: "Lead" }, { date: "2026-03-08 10:31", message: "Sure! We have multiple options. What's your budget?", sender: "AI" }] },
  { id: 2, name: "Priya Patel", phone: "+91 87654 32109", email: "priya@email.com", source: "instagram", assignedAgent: "Amit Kumar", status: "contacted", createdDate: "2026-03-07", notes: "Budget: 50L-80L", conversations: [{ date: "2026-03-07 14:00", message: "Saw your ad on Instagram", sender: "Lead" }] },
  { id: 3, name: "Vikram Singh", phone: "+91 76543 21098", email: "vikram@email.com", source: "website", assignedAgent: "AI Bot", status: "qualified", createdDate: "2026-03-06", notes: "Ready for site visit", conversations: [] },
  { id: 4, name: "Neha Gupta", phone: "+91 65432 10987", email: "neha@email.com", source: "manual", assignedAgent: "Ravi Mehta", status: "converted", createdDate: "2026-03-05", notes: "Booked 2BHK unit", conversations: [] },
  { id: 5, name: "Arjun Reddy", phone: "+91 54321 09876", email: "arjun@email.com", source: "whatsapp", assignedAgent: "AI Bot", status: "new", createdDate: "2026-03-08", notes: "", conversations: [] },
  { id: 6, name: "Kavita Joshi", phone: "+91 43210 98765", email: "kavita@email.com", source: "instagram", assignedAgent: "Amit Kumar", status: "contacted", createdDate: "2026-03-04", notes: "Follow up next week", conversations: [] },
  { id: 7, name: "Deepak Verma", phone: "+91 32109 87654", email: "deepak@email.com", source: "website", assignedAgent: "AI Bot", status: "qualified", createdDate: "2026-03-03", notes: "Comparing with competitors", conversations: [] },
  { id: 8, name: "Sunita Rao", phone: "+91 21098 76543", email: "sunita@email.com", source: "whatsapp", assignedAgent: "Ravi Mehta", status: "new", createdDate: "2026-03-09", notes: "Just inquired", conversations: [] },
];

const statusColors: Record<LeadStatus, string> = {
  new: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  contacted: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  qualified: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  converted: "bg-success/10 text-success border-success/20",
};

const sourceLabels: Record<LeadSource, string> = { whatsapp: "WhatsApp", instagram: "Instagram", website: "Website", manual: "Manual" };

export default function AdminLeads() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const filtered = mockLeads.filter((l) => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase()) || l.phone.includes(search);
    const matchStatus = statusFilter === "all" || l.status === statusFilter;
    const matchSource = sourceFilter === "all" || l.source === sourceFilter;
    return matchSearch && matchStatus && matchSource;
  });

  const stats = {
    total: mockLeads.length,
    new: mockLeads.filter((l) => l.status === "new").length,
    qualified: mockLeads.filter((l) => l.status === "qualified").length,
    converted: mockLeads.filter((l) => l.status === "converted").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Leads Management</h1>
        <p className="text-muted-foreground">Manage and track all platform leads</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Users className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{stats.total}</p><p className="text-xs text-muted-foreground">Total Leads</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><UserPlus className="h-8 w-8 text-blue-500" /><div><p className="text-2xl font-bold">{stats.new}</p><p className="text-xs text-muted-foreground">New Leads</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><UserCheck className="h-8 w-8 text-purple-500" /><div><p className="text-2xl font-bold">{stats.qualified}</p><p className="text-xs text-muted-foreground">Qualified</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><TrendingUp className="h-8 w-8 text-success" /><div><p className="text-2xl font-bold">{stats.converted}</p><p className="text-xs text-muted-foreground">Converted</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Phone</TableHead>
                  <TableHead className="hidden lg:table-cell">Email</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="hidden md:table-cell">Agent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell className="font-medium">{lead.name}</TableCell>
                    <TableCell className="hidden md:table-cell">{lead.phone}</TableCell>
                    <TableCell className="hidden lg:table-cell">{lead.email}</TableCell>
                    <TableCell><Badge variant="outline">{sourceLabels[lead.source]}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell">{lead.assignedAgent}</TableCell>
                    <TableCell><Badge variant="outline" className={statusColors[lead.status]}>{lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}</Badge></TableCell>
                    <TableCell className="hidden lg:table-cell">{lead.createdDate}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedLead(lead); setDrawerOpen(true); }}><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setEditLead({ ...lead }); setEditOpen(true); }}><Edit className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(lead.id)}><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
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

      {/* View Lead Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{selectedLead?.name}</SheetTitle>
            <SheetDescription>Lead details and conversation history</SheetDescription>
          </SheetHeader>
          {selectedLead && (
            <div className="mt-6 space-y-6">
              <div className="space-y-3">
                <div><Label className="text-muted-foreground text-xs">Phone</Label><p className="text-sm font-medium">{selectedLead.phone}</p></div>
                <div><Label className="text-muted-foreground text-xs">Email</Label><p className="text-sm font-medium">{selectedLead.email}</p></div>
                <div><Label className="text-muted-foreground text-xs">Source</Label><p className="text-sm font-medium">{sourceLabels[selectedLead.source]}</p></div>
                <div><Label className="text-muted-foreground text-xs">Assigned Agent</Label><p className="text-sm font-medium">{selectedLead.assignedAgent}</p></div>
                <div><Label className="text-muted-foreground text-xs">Status</Label><Badge variant="outline" className={statusColors[selectedLead.status]}>{selectedLead.status.charAt(0).toUpperCase() + selectedLead.status.slice(1)}</Badge></div>
                <div><Label className="text-muted-foreground text-xs">Created</Label><p className="text-sm font-medium">{selectedLead.createdDate}</p></div>
              </div>
              <Separator />
              <div>
                <Label className="text-muted-foreground text-xs">Notes</Label>
                <p className="text-sm mt-1">{selectedLead.notes || "No notes"}</p>
              </div>
              <Separator />
              <div>
                <Label className="text-muted-foreground text-xs">Conversation History</Label>
                {selectedLead.conversations.length === 0 ? (
                  <p className="text-sm text-muted-foreground mt-2">No conversations yet</p>
                ) : (
                  <div className="mt-2 space-y-3">
                    {selectedLead.conversations.map((c, i) => (
                      <div key={i} className={`p-3 rounded-lg text-sm ${c.sender === "Lead" ? "bg-muted" : "bg-primary/10"}`}>
                        <p className="font-medium text-xs text-muted-foreground mb-1">{c.sender} · {c.date}</p>
                        <p>{c.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Lead Dialog */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Lead</SheetTitle>
            <SheetDescription>Update lead information</SheetDescription>
          </SheetHeader>
          {editLead && (
            <div className="mt-6 space-y-4">
              <div><Label>Name</Label><Input value={editLead.name} onChange={(e) => setEditLead({ ...editLead, name: e.target.value })} /></div>
              <div><Label>Phone</Label><Input value={editLead.phone} onChange={(e) => setEditLead({ ...editLead, phone: e.target.value })} /></div>
              <div><Label>Email</Label><Input value={editLead.email} onChange={(e) => setEditLead({ ...editLead, email: e.target.value })} /></div>
              <div>
                <Label>Status</Label>
                <Select value={editLead.status} onValueChange={(v) => setEditLead({ ...editLead, status: v as LeadStatus })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="converted">Converted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Notes</Label><Textarea value={editLead.notes} onChange={(e) => setEditLead({ ...editLead, notes: e.target.value })} /></div>
              <Button className="w-full" onClick={() => { setEditOpen(false); toast({ title: "Lead Updated", description: `${editLead.name} has been updated.` }); }}>Save Changes</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setDeleteId(null); toast({ title: "Lead Deleted" }); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
