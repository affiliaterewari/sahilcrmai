import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, LifeBuoy, Clock, Image, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const CATEGORIES = [
  "Technical Issue",
  "Integration Issue",
  "AI Agent Issue",
  "Campaign Message Issue",
  "Billing & Subscription",
  "Account Issue",
  "Request Onboarding",
  "General Question",
];

interface Ticket {
  id: number;
  subject: string;
  message: string;
  status: string;
  category: string;
  createdAt: string;
  attachment?: string;
}

const statusColors: Record<string, string> = {
  open: "bg-warning/10 text-warning border-warning/20",
  pending: "bg-info/10 text-info border-info/20",
  resolved: "bg-success/10 text-success border-success/20",
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

function formatTimeAgo(createdAt: string): string {
  if (!createdAt) return "";
  const d = new Date(createdAt);
  if (isNaN(d.getTime())) return createdAt;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return mins <= 1 ? "Just now" : `${mins} minutes ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return d.toLocaleDateString();
}

export default function Support() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ subject: "", message: "", category: "" });
  const [statusFilter, setStatusFilter] = useState("all");
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [ticketMessages, setTicketMessages] = useState<any[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await fetch(`${API_URL}/api/support/tickets`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setTickets(Array.isArray(data) ? data.map((t: any) => ({
          id: t.id,
          subject: t.subject || "",
          message: t.message || "",
          status: t.status || "open",
          category: t.category || "General Question",
          createdAt: formatTimeAgo(t.created_at),
          attachment: t.image_url ? (t.image_url.startsWith("http") ? t.image_url : `${API_URL}${t.image_url}`) : undefined,
        })) : []);
      }
    } catch (e) {
      console.error("Failed to fetch tickets:", e);
      toast({ title: "Error", description: "Could not load tickets.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Handle Request Onboarding redirect
  useEffect(() => {
    const category = searchParams.get("category");
    if (category) {
      setForm((prev) => ({ ...prev, category }));
      setOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = tickets.filter((t) => statusFilter === "all" || t.status === statusFilter);

  const handleOpenTicket = async (ticket: Ticket) => {
    setActiveTicket(ticket);
    setMessagesLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/support/tickets/${ticket.id}/messages`, {
        headers: authHeaders(),
        credentials: "include",
      });
      if (!res.ok) {
        setTicketMessages([]);
        return;
      }
      const data = await res.json();
      const items = Array.isArray(data) ? data : [];
      setTicketMessages(items);
    } catch {
      setTicketMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid File", description: "Only image files are allowed.", variant: "destructive" });
      return;
    }
    setAttachmentFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAttachmentPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.subject.trim() || !form.message.trim()) {
      toast({ title: "Validation Error", description: "Subject and Message are required.", variant: "destructive" });
      return;
    }
    if (!form.category) {
      toast({ title: "Validation Error", description: "Please select a category.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      let imageUrl: string | null = null;
      if (attachmentFile) {
        const fd = new FormData();
        fd.append("image", attachmentFile);
        const upRes = await fetch(`${API_URL}/api/support/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          body: fd,
        });
        if (upRes.ok) {
          const upData = await upRes.json();
          imageUrl = upData.url || null;
        }
      }
      const res = await fetch(`${API_URL}/api/support/tickets`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          category: form.category || "General Question",
          subject: form.subject.trim(),
          message: form.message.trim(),
          image_url: imageUrl || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const newTicket: Ticket = {
          id: data.id ?? Date.now(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          status: "open",
          category: form.category || "General Question",
          createdAt: "Just now",
          attachment: (data.image_url ? `${API_URL}${data.image_url}` : attachmentPreview) || undefined,
        };
        setTickets((prev) => [newTicket, ...prev]);
        setOpen(false);
        setForm({ subject: "", message: "", category: "" });
        setAttachmentPreview(null);
        setAttachmentFile(null);
        toast({ title: "Ticket Created", description: "Your support ticket has been submitted." });
      } else {
        toast({ title: "Error", description: data.message || "Could not submit ticket.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Submit ticket error:", e);
      toast({ title: "Error", description: "Could not submit ticket.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support</h1>
          <p className="text-muted-foreground">Create and manage your support tickets.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />New Ticket</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["all", "open", "pending", "resolved"].map((s) => (
          <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)}>
            {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-center text-muted-foreground py-8">Loading tickets...</p>
        ) : filtered.map((ticket) => (
          <Card key={ticket.id} className="shadow-brand-sm cursor-pointer" onClick={() => handleOpenTicket(ticket)}>
            <CardContent className="p-4 flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <LifeBuoy className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-medium text-foreground">{ticket.subject}</h3>
                  <Badge variant="outline" className={statusColors[ticket.status]}>
                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                  </Badge>
                  {ticket.category && (
                    <Badge variant="secondary" className="text-xs">{ticket.category}</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-1">{ticket.message}</p>
                {ticket.attachment && (
                  <div className="mt-2">
                    <img src={ticket.attachment} alt="Attachment" className="h-16 w-16 rounded-md object-cover border border-border" />
                  </div>
                )}
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                  <Clock className="h-3 w-3" />{ticket.createdAt}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No tickets found.</p>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Support Ticket</DialogTitle>
            <DialogDescription>Describe your issue and we'll get back to you.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subject <span className="text-destructive">*</span></Label>
              <Input placeholder="Brief description of your issue" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Message <span className="text-destructive">*</span></Label>
              <Textarea rows={4} placeholder="Describe your issue in detail..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Attach Screenshot</Label>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              {attachmentPreview ? (
                <div className="relative inline-block">
                  <img src={attachmentPreview} alt="Preview" className="h-24 w-24 rounded-md object-cover border border-border" />
                  <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-5 w-5 rounded-full" onClick={() => { setAttachmentPreview(null); setAttachmentFile(null); }}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Image className="h-4 w-4 mr-2" />Upload Image
                </Button>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={saving}>{saving ? "Submitting..." : "Submit Ticket"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={activeTicket !== null} onOpenChange={(o) => { if (!o) { setActiveTicket(null); setTicketMessages([]); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ticket Conversation</DialogTitle>
            <DialogDescription>{activeTicket?.subject}</DialogDescription>
          </DialogHeader>
          {messagesLoading ? (
            <p className="text-sm text-muted-foreground py-4">Loading messages...</p>
          ) : (
            <div className="space-y-3 max-h-[50vh] overflow-y-auto">
              {ticketMessages.length === 0 && (
                <p className="text-sm text-muted-foreground">No messages yet for this ticket.</p>
              )}
              {ticketMessages.map((m) => (
                <div key={m.id} className="border border-border rounded-lg p-2 text-sm">
                  <p className="text-foreground whitespace-pre-wrap">{m.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{m.created_at_local || m.created_at}</p>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setActiveTicket(null); setTicketMessages([]); }}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
