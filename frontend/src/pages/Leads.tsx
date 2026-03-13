import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Search, Plus, Phone, Mail, Filter, Download, Pencil, Trash2, MessageCircle, Eye, ArrowLeft, MoreVertical, Upload, Send, StickyNote } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useLeadStatuses } from "@/contexts/LeadStatusContext";
import { useTeam } from "@/contexts/TeamContext";
import InternalNotes from "@/components/chat/InternalNotes";
import { useAuth } from "@/contexts/AuthContext";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  source: string;
  property: string;
  value: string;
  assignedTo: string;
  notes?: string;
  createdDate: string;
  conversations?: { date: string; message: string; from: string }[];
}

// agentsList is now derived from TeamContext

export default function Leads() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { statuses, addStatus, deleteStatus, emojiOptions } = useLeadStatuses();
  const { activeAgents } = useTeam();
  const agentsList = [...activeAgents, "Unassigned"];
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSource, setFilterSource] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editOpen, setEditOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", source: "WhatsApp", notes: "", property: "", value: "" });

  const [viewLead, setViewLead] = useState<Lead | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [callLead, setCallLead] = useState<Lead | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<{ rows: string[][]; headers: string[] } | null>(null);
  const [importing, setImporting] = useState(false);
  const [duplicateMode, setDuplicateMode] = useState<"skip" | "update">("skip");
  const importFileRef = useRef<HTMLInputElement>(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const res = await fetch(`${API_URL}/api/leads`, { headers: authHeaders() });
        if (!res.ok) {
          return;
        }

        const json = await res.json();
        const raw = Array.isArray(json)
          ? json
          : Array.isArray((json as any)?.data)
            ? (json as any).data
            : [];

        if (!Array.isArray(raw)) {
          setLeads([]);
          return;
        }

        const mapped: Lead[] = raw.map((l: any) => ({
          id: l.id,
          name: l.name || "Unknown Lead",
          email: l.email || "",
          phone: l.phone_no || l.phone || "",
          status: l.status || "new lead",
          source: l.source || "Website",
          property: l.interested_in || "",
          value: l.value || "",
          assignedTo: l.assigned_agent === user?.id ? "You" : "Unassigned",
          notes: l.notes || "",
          createdDate: (l.created_at || "").slice(0, 10),
          conversations: [],
        }));
        setLeads(mapped);
      } catch {
        setLeads([]);
      }
    };
    fetchLeads();
  }, [API_URL, user?.id]);

  // Custom status modal
  const [createStatusOpen, setCreateStatusOpen] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusEmoji, setNewStatusEmoji] = useState("🏷️");

  const statusColors: Record<string, string> = useMemo(() => {
    const map: Record<string, string> = {};
    statuses.forEach((s) => { map[s.label] = s.color; });
    return map;
  }, [statuses]);

  const filtered = useMemo(() => leads.filter((l) => {
    const q = searchQuery.toLowerCase();
    const matchSearch = l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q);
    const matchSource = filterSource === "all" || l.source === filterSource;
    const matchStatus = filterStatus === "all" || l.status === filterStatus;
    return matchSearch && matchSource && matchStatus;
  }), [leads, searchQuery, filterSource, filterStatus]);

  const openAdd = () => {
    setEditLead(null);
    setForm({ name: "", phone: "", email: "", source: "WhatsApp", notes: "", property: "", value: "" });
    setEditOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditLead(lead);
    setForm({ name: lead.name, phone: lead.phone, email: lead.email, source: lead.source, notes: lead.notes || "", property: lead.property, value: lead.value });
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      toast({ title: "Validation Error", description: "Name and Phone are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone_no: form.phone,
        email: form.email,
        source: form.source,
        value: form.value,
        interested_in: form.property,
        notes: form.notes,
      };
      if (editLead) {
        const res = await fetch(`${API_URL}/api/leads/${editLead.id}`, {
          method: "PUT",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setLeads((prev) =>
            prev.map((l) =>
              l.id === editLead.id
                ? {
                    ...l,
                    name: updated.name,
                    phone: updated.phone_no || "",
                    email: updated.email || "",
                    source: updated.source || "Website",
                    value: updated.value || "",
                    property: updated.interested_in || "",
                    notes: updated.notes || "",
                  }
                : l
            )
          );
          toast({ title: "Lead Updated", description: `"${form.name}" has been updated.` });
        }
      } else {
        const res = await fetch(`${API_URL}/api/leads`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ ...payload, status: "new lead" }),
        });
        if (res.ok) {
          const created = await res.json();
          const newLead: Lead = {
            id: created.id,
            name: created.name,
            phone: created.phone_no || "",
            email: created.email || "",
            source: created.source || "Website",
            status: created.status || "new lead",
            property: created.interested_in || "",
            value: created.value || "",
            assignedTo: created.assigned_agent === user?.id ? "You" : "Unassigned",
            notes: created.notes || "",
            createdDate: (created.created_at || new Date().toISOString()).slice(0, 10),
            conversations: [],
          };
          setLeads((prev) => [newLead, ...prev]);
          toast({ title: "Lead Added", description: `"${form.name}" has been added.` });
        }
      }
    } finally {
      setSaving(false);
      setEditOpen(false);
    }
  };

  const handleStatusChange = async (leadId: number, newStatus: string) => {
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status: newStatus } : l));
    try {
      await fetch(`${API_URL}/api/leads/${leadId}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      toast({ title: "Status Updated", description: `Lead status changed to "${newStatus}".` });
    } catch {
      // ignore, local UI already updated
    }
  };

  const handleAssignChange = async (leadId: number, agent: string) => {
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, assignedTo: agent } : l));
    try {
      await fetch(`${API_URL}/api/leads/${leadId}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ assigned_agent: user?.id }),
      });
      toast({ title: "Agent Assigned", description: `Lead assigned to ${agent}.` });
    } catch {
      // ignore
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    const id = deleteId;
    setDeleteId(null);
    if (id == null) return;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    try {
      await fetch(`${API_URL}/api/leads/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      toast({ title: "Lead Deleted", description: "The lead has been removed." });
    } catch {
      // ignore
    }
    setDeleteId(null);
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    setLeads((prev) => prev.filter((l) => !selectedIds.has(l.id)));
    setSelectedIds(new Set());
    setBulkDeleteOpen(false);
    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`${API_URL}/api/leads/${id}`, {
            method: "DELETE",
            headers: authHeaders(),
          })
        )
      );
      toast({ title: "Leads Deleted", description: `${ids.length} lead(s) have been removed.` });
    } catch {
      // ignore
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((l) => l.id)));
    }
  };

  const handleCreateCampaign = () => {
    const selectedLeads = leads.filter((l) => selectedIds.has(l.id));
    sessionStorage.setItem("campaignLeads", JSON.stringify(selectedLeads));
    navigate("/whatsapp/campaigns/create");
  };

  const handleWhatsAppChat = (lead: Lead) => {
    // Navigate to conversations page and open the chat for this lead
    const contactIndex = lead.id - 1; // Map lead to contact index
    navigate("/conversations", { state: { openContactIndex: Math.min(contactIndex, 4) } });
  };

  const exportCSV = () => {
    const headers = ["Name", "Phone", "Email", "Source", "Status", "Interested In", "Value", "Assigned To", "Created Date"];
    const rows = filtered.map((l) => [l.name, l.phone, l.email, l.source, l.status, l.property, l.value, l.assignedTo, l.createdDate]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads_export.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export Complete", description: "Leads exported as CSV." });
  };

  const exportExcel = () => {
    const headers = ["Name", "Phone", "Email", "Source", "Status", "Interested In", "Value", "Assigned To", "Created Date"];
    const rows = filtered.map((l) => [l.name, l.phone, l.email, l.source, l.status, l.property, l.value, l.assignedTo, l.createdDate]);
    const tsv = [headers, ...rows].map((r) => r.join("\t")).join("\n");
    const blob = new Blob([tsv], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads_export.xls";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export Complete", description: "Leads exported as Excel." });
  };

  // --- CSV Import ---
  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (!text) return;
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast({ title: "Invalid CSV", description: "CSV must have a header row and at least one data row.", variant: "destructive" });
        return;
      }
      const parseCSVLine = (line: string): string[] => {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; }
            else if (ch === '"') { inQuotes = false; }
            else { current += ch; }
          } else {
            if (ch === '"') { inQuotes = true; }
            else if (ch === ',') { result.push(current.trim()); current = ""; }
            else { current += ch; }
          }
        }
        result.push(current.trim());
        return result;
      };
      const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
      const rows = lines.slice(1).map((l) => parseCSVLine(l));
      setImportPreview({ headers: parseCSVLine(lines[0]), rows });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleImport = async () => {
    if (!importPreview) return;
    setImporting(true);
    await new Promise((r) => setTimeout(r, 800));

    const headerMap: Record<string, number> = {};
    importPreview.headers.forEach((h, i) => {
      const key = h.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (key.includes("name")) headerMap.name = i;
      else if (key.includes("phone")) headerMap.phone = i;
      else if (key.includes("email")) headerMap.email = i;
      else if (key.includes("source")) headerMap.source = i;
      else if (key.includes("status")) headerMap.status = i;
      else if (key.includes("interest") || key.includes("property")) headerMap.property = i;
      else if (key.includes("value")) headerMap.value = i;
      else if (key.includes("assign") || key.includes("agent")) headerMap.assignedTo = i;
    });

    let added = 0;
    let skipped = 0;
    let updated = 0;

    const newLeads = [...leads];
    for (const row of importPreview.rows) {
      const phone = row[headerMap.phone] || "";
      const name = row[headerMap.name] || "";
      if (!name && !phone) continue;

      const normalizedPhone = phone.replace(/\s+/g, "");
      const existingIdx = newLeads.findIndex((l) => l.phone.replace(/\s+/g, "") === normalizedPhone && normalizedPhone);

      if (existingIdx >= 0) {
        if (duplicateMode === "skip") {
          skipped++;
          continue;
        } else {
          newLeads[existingIdx] = {
            ...newLeads[existingIdx],
            name: name || newLeads[existingIdx].name,
            email: row[headerMap.email] || newLeads[existingIdx].email,
            source: row[headerMap.source] || newLeads[existingIdx].source,
            property: row[headerMap.property] || newLeads[existingIdx].property,
            value: row[headerMap.value] || newLeads[existingIdx].value,
            assignedTo: row[headerMap.assignedTo] || newLeads[existingIdx].assignedTo,
          };
          updated++;
        }
      } else {
        newLeads.unshift({
          id: Date.now() + added,
          name,
          phone,
          email: row[headerMap.email] || "",
          source: row[headerMap.source] || "Website",
          status: row[headerMap.status] || "New Lead",
          property: row[headerMap.property] || "",
          value: row[headerMap.value] || "",
          assignedTo: row[headerMap.assignedTo] || "Unassigned",
          notes: "",
          createdDate: new Date().toISOString().slice(0, 10),
          conversations: [],
        });
        added++;
      }
    }

    setLeads(newLeads);
    setImporting(false);
    setImportOpen(false);
    setImportFile(null);
    setImportPreview(null);

    const parts = [`${added} added`];
    if (updated > 0) parts.push(`${updated} updated`);
    if (skipped > 0) parts.push(`${skipped} skipped`);
    toast({ title: "Leads imported successfully", description: parts.join(", ") + "." });
  };

  const handleSaveCustomStatus = () => {
    if (!newStatusName.trim()) {
      toast({ title: "Error", description: "Status name is required.", variant: "destructive" });
      return;
    }
    addStatus(newStatusName.trim(), newStatusEmoji);
    toast({ title: "Status Created", description: `"${newStatusName}" has been added.` });
    setNewStatusName("");
    setNewStatusEmoji("🏷️");
    setCreateStatusOpen(false);
  };

  // ─── View Lead Detail ───
  if (viewLead) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setViewLead(null)}><ArrowLeft className="h-5 w-5" /></Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{viewLead.name}</h1>
            <p className="text-muted-foreground">Lead Profile</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardHeader><h3 className="font-semibold text-foreground">Contact Info</h3></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div><Label className="text-muted-foreground text-xs">Name</Label><p className="text-foreground font-medium">{viewLead.name}</p></div>
              <div><Label className="text-muted-foreground text-xs">Email</Label><p className="text-foreground">{viewLead.email}</p></div>
              <div><Label className="text-muted-foreground text-xs">Phone</Label><p className="text-foreground">{viewLead.phone}</p></div>
              <div><Label className="text-muted-foreground text-xs">Source</Label><p className="text-foreground">{viewLead.source}</p></div>
              <div><Label className="text-muted-foreground text-xs">Created</Label><p className="text-foreground">{viewLead.createdDate}</p></div>
              <Separator />
              <div><Label className="text-muted-foreground text-xs">Status</Label>
                <Badge variant="outline" className={`mt-1 ${statusColors[viewLead.status] || ""}`}>{viewLead.status}</Badge>
              </div>
              <div><Label className="text-muted-foreground text-xs">Interested In</Label><p className="text-foreground">{viewLead.property}</p></div>
              <div><Label className="text-muted-foreground text-xs">Value</Label><p className="text-foreground font-medium">{viewLead.value}</p></div>
              <div><Label className="text-muted-foreground text-xs">Assigned To</Label><p className="text-foreground">{viewLead.assignedTo}</p></div>
              {viewLead.notes && <div><Label className="text-muted-foreground text-xs">Notes</Label><p className="text-foreground">{viewLead.notes}</p></div>}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardContent className="pt-6">
              <Tabs defaultValue="conversations">
                <TabsList>
                  <TabsTrigger value="conversations">Conversation History</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>
                <TabsContent value="conversations" className="mt-4 space-y-3">
                  {(!viewLead.conversations || viewLead.conversations.length === 0) ? (
                    <p className="text-muted-foreground text-sm text-center py-8">No conversation history.</p>
                  ) : (
                    viewLead.conversations.map((c, i) => (
                      <div key={i} className={`flex ${c.from === "agent" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[70%] rounded-lg px-4 py-2 text-sm ${c.from === "agent" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                          <p>{c.message}</p>
                          <p className={`text-xs mt-1 ${c.from === "agent" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{c.date}</p>
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>
                <TabsContent value="notes" className="mt-4">
                  <div className="border border-border rounded-lg overflow-hidden">
                    <InternalNotes leadId={viewLead.id} />
                  </div>
                </TabsContent>
                <TabsContent value="activity" className="mt-4 space-y-2">
                  <div className="text-sm text-muted-foreground border-l-2 border-border pl-4 py-1">Lead created on {viewLead.createdDate}</div>
                  <div className="text-sm text-muted-foreground border-l-2 border-border pl-4 py-1">Status set to "{viewLead.status}"</div>
                  {viewLead.conversations && viewLead.conversations.length > 0 && (
                    <div className="text-sm text-muted-foreground border-l-2 border-border pl-4 py-1">{viewLead.conversations.length} message(s) exchanged</div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ─── Main List View ───
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-muted-foreground">Manage your leads pipeline.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {selectedIds.size > 0 && (
            <>
              <Button size="sm" onClick={handleCreateCampaign} className="gap-1.5">
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Create Campaign</span>
                <Badge variant="secondary" className="ml-1 text-xs">{selectedIds.size}</Badge>
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setBulkDeleteOpen(true)} className="gap-1.5">
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Delete</span>
                <Badge variant="secondary" className="ml-1 text-xs bg-destructive-foreground/20 text-destructive-foreground">{selectedIds.size}</Badge>
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4 mr-2" /><span className="hidden sm:inline">Import Leads</span><span className="sm:hidden">Import</span>
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Export</Button>
            </PopoverTrigger>
            <PopoverContent className="w-44 p-2 space-y-1">
              <Button variant="ghost" size="sm" className="w-full justify-start" onClick={exportCSV}>Export as CSV</Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" onClick={exportExcel}>Export as Excel</Button>
            </PopoverContent>
          </Popover>
          <Button onClick={openAdd} size="sm"><Plus className="h-4 w-4 mr-2" />Add Lead</Button>
        </div>
      </div>

      <Card className="shadow-brand-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" />Filter</Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs">Lead Source</Label>
                  <Select value={filterSource} onValueChange={setFilterSource}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Website">Website</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Lead Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {statuses.map((s) => <SelectItem key={s.value} value={s.label}>{s.emoji} {s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => { setFilterSource("all"); setFilterStatus("all"); }}>Clear Filters</Button>
              </PopoverContent>
            </Popover>
            {(filterSource !== "all" || filterStatus !== "all") && (
              <div className="flex items-center gap-2">
                {filterSource !== "all" && <Badge variant="secondary">{filterSource} <button type="button" className="ml-1" onClick={() => setFilterSource("all")}>×</button></Badge>}
                {filterStatus !== "all" && <Badge variant="secondary">{filterStatus} <button type="button" className="ml-1" onClick={() => setFilterStatus("all")}>×</button></Badge>}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={filtered.length > 0 && selectedIds.size === filtered.length}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Interested In</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((lead) => (
                <TableRow key={lead.id} className={`hover:bg-muted/50 ${selectedIds.has(lead.id) ? "bg-muted/30" : ""}`}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.has(lead.id)}
                      onCheckedChange={() => toggleSelect(lead.id)}
                      aria-label={`Select ${lead.name}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{lead.name}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{lead.email}</span>
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select value={lead.status} onValueChange={(v) => handleStatusChange(lead.id, v)}>
                      <SelectTrigger className="h-7 w-auto border-0 p-0 focus:ring-0 shadow-none">
                        <Badge variant="outline" className={statusColors[lead.status] || ""}>{lead.status}</Badge>
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((s) => <SelectItem key={s.value} value={s.label}>{s.emoji} {s.label}</SelectItem>)}
                        <div className="border-t border-border mt-1 pt-1">
                          <button
                            className="w-full text-left px-2 py-1.5 text-sm text-primary hover:bg-accent rounded-sm flex items-center gap-2"
                            onClick={(e) => { e.stopPropagation(); setCreateStatusOpen(true); }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Create
                          </button>
                        </div>
                        {statuses.filter((s) => s.isCustom).length > 0 && (
                          <div className="border-t border-border mt-1 pt-1">
                            {statuses.filter((s) => s.isCustom).map((s) => (
                              <button
                                key={s.value}
                                className="w-full text-left px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 rounded-sm flex items-center gap-2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteStatus(s.value);
                                  toast({ title: "Status Deleted", description: `"${s.label}" has been removed.` });
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete "{s.label}"
                              </button>
                            ))}
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lead.source}</TableCell>
                  <TableCell className="text-foreground">{lead.property}</TableCell>
                  <TableCell className="font-medium text-foreground">{lead.value}</TableCell>
                  <TableCell>
                    <Select value={lead.assignedTo} onValueChange={(v) => handleAssignChange(lead.id, v)}>
                      <SelectTrigger className="h-7 w-auto border-0 p-0 focus:ring-0 shadow-none">
                        <span className={`text-sm ${lead.assignedTo === "Unassigned" ? "text-muted-foreground italic" : "text-foreground font-medium"}`}>
                          {lead.assignedTo}
                        </span>
                      </SelectTrigger>
                      <SelectContent>
                        {agentsList.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setCallLead(lead)}><Phone className="h-4 w-4 mr-2" />Call Lead</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleWhatsAppChat(lead)}><MessageCircle className="h-4 w-4 mr-2" />WhatsApp Chat</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setViewLead(lead)}><Eye className="h-4 w-4 mr-2" />View Lead</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(lead)}><Pencil className="h-4 w-4 mr-2" />Edit Lead</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(lead.id)}><Trash2 className="h-4 w-4 mr-2" />Delete Lead</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No leads match your filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit / Add Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editLead ? "Edit Lead" : "Add Lead"}</DialogTitle>
            <DialogDescription>{editLead ? "Update lead details below." : "Enter lead details below."}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Name <span className="text-destructive">*</span></Label>
              <Input placeholder="Lead name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone <span className="text-destructive">*</span></Label>
                <Input placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input placeholder="email@example.com" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Source</Label>
                <Select value={form.source} onValueChange={(v) => setForm((p) => ({ ...p, source: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                    <SelectItem value="Instagram">Instagram</SelectItem>
                    <SelectItem value="Facebook">Facebook</SelectItem>
                    <SelectItem value="Website">Website</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input placeholder="₹1.2 Cr" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Interested In</Label>
              <Input placeholder="Product or service of interest" value={form.property} onChange={(e) => setForm((p) => ({ ...p, property: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea rows={2} placeholder="Any notes..." value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : editLead ? "Update Lead" : "Add Lead"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Leads Dialog */}
      <Dialog open={importOpen} onOpenChange={(o) => { if (!o) { setImportOpen(false); setImportFile(null); setImportPreview(null); } else setImportOpen(true); }}>
        <DialogContent className="sm:max-w-2xl p-0 gap-0 overflow-hidden">
          <div className="px-6 pt-6 pb-4">
            <DialogHeader>
              <DialogTitle className="text-lg">Import Leads</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-1">
                Upload a CSV file with columns: Name, Phone, Email, Source, Status, Interested In, Value, Assigned To.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="px-6 space-y-5 max-h-[60vh] overflow-y-auto">
            <input ref={importFileRef} type="file" accept=".csv" className="hidden" onChange={handleImportFileChange} />
            <div
              onClick={() => importFileRef.current?.click()}
              className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  {importFile ? importFile.name : "Click to upload CSV file"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {importFile ? `${(importFile.size / 1024).toFixed(1)} KB` : "Drag & drop or click to browse"}
                </p>
              </div>
            </div>

            {importPreview && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">Preview</p>
                  <Badge variant="secondary" className="text-xs">{importPreview.rows.length} row(s)</Badge>
                </div>
                <div className="border border-border rounded-lg overflow-hidden">
                  <div className="overflow-auto max-h-48">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-muted/80 backdrop-blur-sm">
                          {importPreview.headers.map((h, i) => (
                            <th key={i} className="px-3 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap border-b border-border">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {importPreview.rows.slice(0, 5).map((row, ri) => (
                          <tr key={ri} className="border-t border-border/50 hover:bg-muted/30 transition-colors">
                            {row.map((cell, ci) => (
                              <td key={ci} className="px-3 py-1.5 text-foreground whitespace-nowrap">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {importPreview.rows.length > 5 && (
                    <div className="bg-muted/30 border-t border-border px-3 py-1.5">
                      <p className="text-xs text-muted-foreground text-center">+{importPreview.rows.length - 5} more rows</p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Duplicate handling (matched by phone number)</Label>
                  <Select value={duplicateMode} onValueChange={(v) => setDuplicateMode(v as "skip" | "update")}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skip">Skip duplicates</SelectItem>
                      <SelectItem value="update">Update existing leads</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 mt-4 border-t border-border bg-muted/30 flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setImportOpen(false); setImportFile(null); setImportPreview(null); }}>Cancel</Button>
            <Button size="sm" onClick={handleImport} disabled={importing || !importPreview}>
              {importing ? "Importing..." : "Import Leads"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(o) => { if (!o) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this lead? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Selected Leads</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete {selectedIds.size} selected lead(s)? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={callLead !== null} onOpenChange={(o) => { if (!o) setCallLead(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Call Lead</DialogTitle>
            <DialogDescription>Phone number for {callLead?.name}</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 py-4">
            <Phone className="h-5 w-5 text-primary" />
            <span className="text-lg font-medium text-foreground">{callLead?.phone}</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCallLead(null)}>Close</Button>
            <Button onClick={() => { window.open(`tel:${callLead?.phone}`); setCallLead(null); }}>
              <Phone className="h-4 w-4 mr-2" />Dial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Custom Status Modal */}
      <Dialog open={createStatusOpen} onOpenChange={setCreateStatusOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Create Custom Status</DialogTitle>
            <DialogDescription>Add a new status to your pipeline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Status Name</Label>
              <Input placeholder="e.g. Hot Lead" value={newStatusName} onChange={(e) => setNewStatusName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Select Icon</Label>
              <div className="flex flex-wrap gap-2">
                {emojiOptions.map((e) => (
                  <button
                    key={e}
                    onClick={() => setNewStatusEmoji(e)}
                    className={`h-9 w-9 rounded-md border text-lg flex items-center justify-center transition-colors ${newStatusEmoji === e ? "border-primary bg-primary/10" : "border-border hover:bg-muted"}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateStatusOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveCustomStatus}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
