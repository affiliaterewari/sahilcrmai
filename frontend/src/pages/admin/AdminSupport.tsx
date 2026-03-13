import { useState, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  LifeBuoy, Search, Send, ArrowLeft, Clock, User, Paperclip, X,
  TicketCheck, AlertTriangle, Timer, MessageSquare, Bot, ArrowUpRight,
  StickyNote, FileText, FileArchive, File, CheckCircle2, RotateCcw,
  XCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// ─── Types ───────────────────────────────────────────────────────────
type TicketStatus = "open" | "in_progress" | "waiting" | "resolved" | "closed";
type Priority = "urgent" | "high" | "medium" | "low";
type Category = "Technical Issue" | "Integration Issue" | "AI Agent Issue" | "Campaign Message Issue" | "Billing & Subscription" | "Account Issue" | "Request Onboarding" | "General Question";

interface Attachment {
  name: string;
  type: string;        // mime‑like: image, pdf, doc, zip, log
  url: string;         // data‑url or mock
}

interface TicketMessage {
  id: number;
  sender: "user" | "admin";
  message: string;
  time: string;
  attachments?: Attachment[];
}

interface TimelineEvent {
  time: string;
  text: string;
}

interface Ticket {
  id: number;
  subject: string;
  user: string;
  email: string;
  status: TicketStatus;
  priority: Priority;
  category: Category;
  assignedTo: string;
  created: string;
  lastUpdate: string;
  messages: TicketMessage[];
  internalNotes: string;
  timeline: TimelineEvent[];
  customerPlan: string;
  customerSignup: string;
  customerTickets: number;
  escalatedTo?: string;
}

// ─── Constants ───────────────────────────────────────────────────────
const AGENTS = ["Aman", "Rahul", "Priya"];
const CATEGORIES: Category[] = ["Technical Issue", "Integration Issue", "AI Agent Issue", "Campaign Message Issue", "Billing & Subscription", "Account Issue", "Request Onboarding", "General Question"];
const STATUSES: TicketStatus[] = ["open", "in_progress", "waiting", "resolved", "closed"];
const PRIORITIES: Priority[] = ["urgent", "high", "medium", "low"];

const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting: "Waiting for Customer",
  resolved: "Resolved",
  closed: "Closed",
};

const STATUS_COLORS: Record<TicketStatus, string> = {
  open: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  in_progress: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  waiting: "bg-purple-500/15 text-purple-600 border-purple-500/30",
  resolved: "bg-green-500/15 text-green-600 border-green-500/30",
  closed: "bg-muted text-muted-foreground border-border",
};

const PRIORITY_COLORS: Record<Priority, string> = {
  urgent: "bg-red-500/15 text-red-600 border-red-500/30",
  high: "bg-orange-500/15 text-orange-600 border-orange-500/30",
  medium: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  low: "bg-muted text-muted-foreground border-border",
};

const CANNED_RESPONSES = [
  "Hello, thank you for contacting support. We are checking your issue.",
  "Your issue has been resolved. Please confirm.",
  "We've escalated this to the relevant team. You will be updated shortly.",
  "Could you please share a screenshot for us to investigate further?",
  "We apologize for the inconvenience. This is a known issue and a fix is being deployed.",
];

// ─── Mock data ──────────────────────────────────────────────────────
const initialTickets: Ticket[] = [
  {
    id: 1001, subject: "WhatsApp integration not connecting", user: "Raj Mehta", email: "raj@realty.com",
    status: "open", priority: "high", category: "Integration Issue", assignedTo: "Aman",
    created: "2 hours ago", lastUpdate: "1 hour ago",
    internalNotes: "User exceeded API message limit.",
    customerPlan: "Pro", customerSignup: "Mar 2025", customerTickets: 4,
    timeline: [
      { time: "10:20", text: "Ticket created by Raj Mehta" },
      { time: "10:25", text: "Auto-assigned to Aman" },
      { time: "10:40", text: "Agent Aman replied" },
    ],
    messages: [
      { id: 1, sender: "user", message: "I've been trying to connect my WhatsApp Business account but I keep getting an error. The token seems valid.", time: "2 hours ago" },
      { id: 2, sender: "admin", message: "Hi Raj, could you share the error message you're seeing? Also, please verify your WABA ID is correct.", time: "1 hour ago" },
    ],
  },
  {
    id: 1002, subject: "Billing charged twice this month", user: "Anita Desai", email: "anita@homes.com",
    status: "in_progress", priority: "urgent", category: "Billing & Subscription", assignedTo: "Rahul",
    created: "1 day ago", lastUpdate: "5 hours ago",
    internalNotes: "Duplicate charge confirmed in Razorpay dashboard.",
    customerPlan: "Business", customerSignup: "Jan 2025", customerTickets: 2,
    timeline: [
      { time: "09:00", text: "Ticket created" },
      { time: "09:15", text: "Assigned to Rahul" },
      { time: "09:30", text: "Agent Rahul replied" },
      { time: "14:00", text: "Customer replied with card details" },
      { time: "14:30", text: "Ticket marked In Progress" },
    ],
    messages: [
      { id: 1, sender: "user", message: "I was charged ₹2,999 twice on my card this month. Please refund the extra charge.", time: "1 day ago" },
      { id: 2, sender: "admin", message: "We're looking into this. Can you share the last 4 digits of the card?", time: "12 hours ago" },
      { id: 3, sender: "user", message: "Last 4 digits: 4521", time: "5 hours ago" },
    ],
  },
  {
    id: 1003, subject: "How to export leads as CSV?", user: "Vikram Singh", email: "vikram@prop.com",
    status: "resolved", priority: "low", category: "General Question", assignedTo: "Priya",
    created: "3 days ago", lastUpdate: "2 days ago",
    internalNotes: "",
    customerPlan: "Free", customerSignup: "Dec 2025", customerTickets: 1,
    timeline: [
      { time: "11:00", text: "Ticket created" },
      { time: "11:30", text: "Agent Priya replied" },
      { time: "12:00", text: "Customer confirmed resolution" },
      { time: "12:05", text: "Ticket marked Resolved" },
    ],
    messages: [
      { id: 1, sender: "user", message: "Is there a way to export my leads list as a CSV file?", time: "3 days ago" },
      { id: 2, sender: "admin", message: "Yes! Go to Leads page → click the Export button on top right. You can choose CSV or Excel.", time: "2 days ago" },
      { id: 3, sender: "user", message: "Found it, thanks!", time: "2 days ago" },
    ],
  },
  {
    id: 1004, subject: "AI agent giving wrong property prices", user: "Sarah Johnson", email: "sarah@skyline.com",
    status: "open", priority: "medium", category: "Technical Issue", assignedTo: "",
    created: "4 hours ago", lastUpdate: "4 hours ago",
    internalNotes: "",
    customerPlan: "Pro", customerSignup: "Feb 2025", customerTickets: 6,
    timeline: [
      { time: "14:00", text: "Ticket created by Sarah Johnson" },
    ],
    messages: [
      { id: 1, sender: "user", message: "My AI agent is quoting old prices to customers. I updated the knowledge base but it's still using outdated info.", time: "4 hours ago" },
    ],
  },
  {
    id: 1005, subject: "Cannot access analytics page", user: "Meera Joshi", email: "meera@estate.com",
    status: "waiting", priority: "medium", category: "AI Agent Issue", assignedTo: "Aman",
    created: "6 hours ago", lastUpdate: "3 hours ago",
    internalNotes: "Likely a caching issue.",
    customerPlan: "Business", customerSignup: "Nov 2025", customerTickets: 3,
    timeline: [
      { time: "08:00", text: "Ticket created" },
      { time: "08:30", text: "Assigned to Aman" },
      { time: "09:00", text: "Agent replied, waiting for customer" },
    ],
    messages: [
      { id: 1, sender: "user", message: "The analytics page shows a blank screen after the latest update.", time: "6 hours ago" },
      { id: 2, sender: "admin", message: "Could you try clearing your browser cache and let us know?", time: "3 hours ago" },
    ],
  },
  {
    id: 1006, subject: "Account locked after wrong password", user: "Karan Patel", email: "karan@build.com",
    status: "closed", priority: "low", category: "Account Issue", assignedTo: "Priya",
    created: "5 days ago", lastUpdate: "4 days ago",
    internalNotes: "Account unlocked manually.",
    customerPlan: "Free", customerSignup: "Jan 2026", customerTickets: 1,
    timeline: [
      { time: "10:00", text: "Ticket created" },
      { time: "10:20", text: "Agent Priya unlocked account" },
      { time: "10:25", text: "Ticket closed" },
    ],
    messages: [
      { id: 1, sender: "user", message: "My account got locked after 5 wrong password attempts.", time: "5 days ago" },
      { id: 2, sender: "admin", message: "Your account has been unlocked. Please reset your password.", time: "4 days ago" },
    ],
  },
];

// ─── Component ──────────────────────────────────────────────────────
export default function AdminSupport() {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<Attachment[]>([]);
  const [cannedOpen, setCannedOpen] = useState(false);
  const [notesEdit, setNotesEdit] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update helper
  const updateTicket = (id: number, patch: Partial<Ticket>) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    if (selectedTicket?.id === id) setSelectedTicket((prev) => prev ? { ...prev, ...patch } : null);
  };

  // ── Filters ──
  const filtered = useMemo(() =>
    tickets.filter((t) => {
      if (filterStatus !== "all" && t.status !== filterStatus) return false;
      if (filterPriority !== "all" && t.priority !== filterPriority) return false;
      if (filterAgent !== "all" && t.assignedTo !== filterAgent) return false;
      if (filterCategory !== "all" && t.category !== filterCategory) return false;
      if (search) {
        const q = search.toLowerCase();
        return t.subject.toLowerCase().includes(q) || t.user.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || String(t.id).includes(q);
      }
      return true;
    }), [tickets, filterStatus, filterPriority, filterAgent, filterCategory, search]);

  // ── Stats ──
  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    avgResponse: "12 min",
  }), [tickets]);

  // ── File upload ──
  const ALLOWED_TYPES = ["image/", "application/pdf", "application/msword", "application/vnd.openxmlformats", "application/zip", "text/plain", "text/x-log"];
  const fileTypeLabel = (type: string) => {
    if (type.startsWith("image")) return "image";
    if (type.includes("pdf")) return "pdf";
    if (type.includes("word") || type.includes("openxmlformats")) return "doc";
    if (type.includes("zip")) return "zip";
    return "log";
  };
  const fileIcon = (t: string) => {
    if (t === "image") return null; // show preview
    if (t === "pdf") return <FileText className="h-5 w-5 text-red-500" />;
    if (t === "doc") return <FileText className="h-5 w-5 text-blue-500" />;
    if (t === "zip") return <FileArchive className="h-5 w-5 text-yellow-600" />;
    return <File className="h-5 w-5 text-muted-foreground" />;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const ok = ALLOWED_TYPES.some((t) => file.type.startsWith(t) || file.name.endsWith(".log"));
      if (!ok) {
        toast({ title: "Unsupported file", description: `${file.name} is not supported.`, variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        setReplyAttachments((prev) => [...prev, { name: file.name, type: fileTypeLabel(file.type), url: ev.target?.result as string }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeAttachment = (idx: number) => setReplyAttachments((prev) => prev.filter((_, i) => i !== idx));

  // ── Reply ──
  const handleReply = async () => {
    if (!reply.trim() && replyAttachments.length === 0) return;
    if (!selectedTicket) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    const newMsg: TicketMessage = {
      id: Date.now(), sender: "admin", message: reply.trim(), time: "Just now",
      attachments: replyAttachments.length > 0 ? [...replyAttachments] : undefined,
    };
    const newTimeline: TimelineEvent = { time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: "Admin replied" };
    updateTicket(selectedTicket.id, {
      messages: [...selectedTicket.messages, newMsg],
      timeline: [...selectedTicket.timeline, newTimeline],
      lastUpdate: "Just now",
    });
    setReply("");
    setReplyAttachments([]);
    setSending(false);
    toast({ title: "Reply Sent" });
  };

  // ── AI Suggest ──
  const generateAiSuggestion = () => {
    if (!selectedTicket) return;
    const suggestions: Record<string, string> = {
      "WhatsApp API Issue": `Hello ${selectedTicket.user.split(" ")[0]}, this issue typically occurs when the WhatsApp token expires. Please reconnect WhatsApp from the Integrations page and try again.`,
      "Billing Issue": `Hello ${selectedTicket.user.split(" ")[0]}, we've reviewed your billing concern. Our finance team has initiated a refund which should reflect in 3-5 business days.`,
      "Technical Issue": `Hello ${selectedTicket.user.split(" ")[0]}, we've identified the issue and our engineering team is working on a fix. In the meantime, please try clearing your cache.`,
      "Account Problem": `Hello ${selectedTicket.user.split(" ")[0]}, your account has been reviewed and the restriction has been lifted. Please try logging in again.`,
      "Feature Request": `Hello ${selectedTicket.user.split(" ")[0]}, thank you for the suggestion! We've added this to our product roadmap and will notify you when it's available.`,
      "Bug Report": `Hello ${selectedTicket.user.split(" ")[0]}, we've reproduced the bug and a fix will be deployed shortly. We apologize for the inconvenience.`,
    };
    setAiSuggestion(suggestions[selectedTicket.category] || suggestions["Technical Issue"]!);
  };

  // ── Escalation ──
  const handleEscalate = (to: string) => {
    if (!selectedTicket) return;
    const ev: TimelineEvent = { time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: `Escalated to ${to}` };
    updateTicket(selectedTicket.id, { escalatedTo: to, timeline: [...selectedTicket.timeline, ev] });
    toast({ title: "Ticket Escalated", description: `Escalated to ${to}` });
  };

  // ── Status actions ──
  const changeStatus = (status: TicketStatus) => {
    if (!selectedTicket) return;
    const ev: TimelineEvent = { time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: `Status changed to ${STATUS_LABEL[status]}` };
    updateTicket(selectedTicket.id, { status, timeline: [...selectedTicket.timeline, ev], lastUpdate: "Just now" });
    toast({ title: "Status Updated", description: STATUS_LABEL[status] });
  };

  // ── Ticket Detail View ──────────────────────────────────────────
  if (selectedTicket) {
    return (
      <div className="space-y-4 animate-fade-in">
        <Button variant="ghost" size="sm" onClick={() => { setSelectedTicket(null); setAiSuggestion(""); }} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Tickets
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
          {/* Main column */}
          <div className="space-y-4 min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-foreground truncate">#{selectedTicket.id}: {selectedTicket.subject}</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                  <User className="h-3.5 w-3.5" /> {selectedTicket.user} · {selectedTicket.email}
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="outline" className={STATUS_COLORS[selectedTicket.status]}>{STATUS_LABEL[selectedTicket.status]}</Badge>
                  <Badge variant="outline" className={PRIORITY_COLORS[selectedTicket.priority] + " capitalize"}>{selectedTicket.priority}</Badge>
                  <Badge variant="outline">{selectedTicket.category}</Badge>
                  {selectedTicket.assignedTo && <Badge variant="secondary">Assigned: {selectedTicket.assignedTo}</Badge>}
                  {selectedTicket.escalatedTo && <Badge variant="destructive">Escalated: {selectedTicket.escalatedTo}</Badge>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Select value={selectedTicket.status} onValueChange={(v) => changeStatus(v as TicketStatus)}>
                  <SelectTrigger className="w-[170px] h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={selectedTicket.priority} onValueChange={(v) => { updateTicket(selectedTicket.id, { priority: v as Priority }); toast({ title: "Priority updated" }); }}>
                  <SelectTrigger className="w-[110px] h-9 text-xs capitalize"><SelectValue /></SelectTrigger>
                  <SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={selectedTicket.assignedTo || "unassigned"} onValueChange={(v) => {
                  const agent = v === "unassigned" ? "" : v;
                  const ev: TimelineEvent = { time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: agent ? `Assigned to ${agent}` : "Unassigned" };
                  updateTicket(selectedTicket.id, { assignedTo: agent, timeline: [...selectedTicket.timeline, ev] });
                  toast({ title: agent ? `Assigned to ${agent}` : "Unassigned" });
                }}>
                  <SelectTrigger className="w-[120px] h-9 text-xs"><SelectValue placeholder="Assign" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {AGENTS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Resolution / Escalation controls */}
            <div className="flex flex-wrap gap-2">
              {selectedTicket.status !== "resolved" && (
                <Button size="sm" variant="outline" className="gap-1 text-green-600" onClick={() => changeStatus("resolved")}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                </Button>
              )}
              {selectedTicket.status !== "closed" && (
                <Button size="sm" variant="outline" className="gap-1" onClick={() => changeStatus("closed")}>
                  <XCircle className="h-3.5 w-3.5" /> Close
                </Button>
              )}
              {(selectedTicket.status === "resolved" || selectedTicket.status === "closed") && (
                <Button size="sm" variant="outline" className="gap-1" onClick={() => changeStatus("open")}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reopen
                </Button>
              )}
              <Button size="sm" variant="outline" className="gap-1" onClick={() => handleEscalate("Manager")}>
                <ArrowUpRight className="h-3.5 w-3.5" /> Escalate to Manager
              </Button>
              <Button size="sm" variant="outline" className="gap-1" onClick={() => handleEscalate("Technical Team")}>
                <ArrowUpRight className="h-3.5 w-3.5" /> Escalate to Technical Team
              </Button>
            </div>

            {/* Messages */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <ScrollArea className="max-h-[400px]">
                  <div className="space-y-3 pr-2">
                    {selectedTicket.messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${msg.sender === "admin" ? "bg-primary/10" : "bg-muted"}`}>
                          <p className="text-sm">{msg.message}</p>
                          {msg.attachments?.map((att, i) => (
                            <div key={i} className="mt-2">
                              {att.type === "image" ? (
                                <img src={att.url} alt={att.name} className="rounded-md max-h-40 object-cover border border-border" />
                              ) : (
                                <div className="flex items-center gap-2 p-2 rounded border border-border bg-background">
                                  {fileIcon(att.type)}
                                  <span className="text-xs truncate">{att.name}</span>
                                </div>
                              )}
                            </div>
                          ))}
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Clock className="h-3 w-3" /> {msg.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Reply area */}
            <div className="space-y-2">
              {/* Attachments preview */}
              {replyAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {replyAttachments.map((att, i) => (
                    <div key={i} className="relative">
                      {att.type === "image" ? (
                        <img src={att.url} alt={att.name} className="h-16 w-16 rounded-md object-cover border border-border" />
                      ) : (
                        <div className="h-16 w-16 rounded-md border border-border flex flex-col items-center justify-center bg-muted gap-0.5">
                          {fileIcon(att.type)}
                          <span className="text-[9px] text-muted-foreground truncate max-w-[56px]">{att.name}</span>
                        </div>
                      )}
                      <Button variant="destructive" size="icon" className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full" onClick={() => removeAttachment(i)}>
                        <X className="h-2.5 w-2.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* AI suggestion */}
              {aiSuggestion && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="p-3 space-y-2">
                    <p className="text-xs font-medium flex items-center gap-1"><Bot className="h-3.5 w-3.5" /> AI Suggested Reply</p>
                    <p className="text-sm">{aiSuggestion}</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="default" onClick={() => { setReply(aiSuggestion); setAiSuggestion(""); }}>Insert Reply</Button>
                      <Button size="sm" variant="outline" onClick={generateAiSuggestion}>Regenerate</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-2">
                <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.doc,.docx,.zip,.log,.txt" className="hidden" onChange={handleFileChange} />
                <Button variant="outline" size="icon" className="shrink-0 self-end" onClick={() => fileInputRef.current?.click()}>
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="shrink-0 self-end" title="Canned Responses" onClick={() => setCannedOpen(true)}>
                  <MessageSquare className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="shrink-0 self-end" title="AI Suggest" onClick={generateAiSuggestion}>
                  <Bot className="h-4 w-4" />
                </Button>
                <Textarea placeholder="Type your reply..." value={reply} onChange={(e) => setReply(e.target.value)} rows={3} className="flex-1" maxLength={2000} />
                <Button onClick={handleReply} disabled={sending || (!reply.trim() && replyAttachments.length === 0)} className="self-end">
                  <Send className="h-4 w-4 mr-1" /> {sending ? "..." : "Reply"}
                </Button>
              </div>
            </div>

            {/* Internal Notes */}
            <Card>
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><StickyNote className="h-4 w-4" /> Internal Notes <Badge variant="outline" className="text-[10px]">Admin only</Badge></CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                {notesEdit ? (
                  <div className="space-y-2">
                    <Textarea value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} rows={3} placeholder="Add internal notes..." />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => { updateTicket(selectedTicket.id, { internalNotes: notesDraft }); setNotesEdit(false); toast({ title: "Notes saved" }); }}>Save</Button>
                      <Button size="sm" variant="outline" onClick={() => setNotesEdit(false)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="cursor-pointer" onClick={() => { setNotesDraft(selectedTicket.internalNotes); setNotesEdit(true); }}>
                    {selectedTicket.internalNotes ? (
                      <p className="text-sm text-muted-foreground">{selectedTicket.internalNotes}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Click to add internal notes...</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><Clock className="h-4 w-4" /> Activity Timeline</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="space-y-0">
                  {selectedTicket.timeline.map((ev, i) => (
                    <div key={i} className="flex gap-3 relative">
                      <div className="flex flex-col items-center">
                        <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                        {i < selectedTicket.timeline.length - 1 && <div className="w-px flex-1 bg-border" />}
                      </div>
                      <div className="pb-3">
                        <p className="text-sm">{ev.text}</p>
                        <p className="text-xs text-muted-foreground">{ev.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customer Info Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm">Customer Info</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{selectedTicket.user}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium text-xs">{selectedTicket.email}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><Badge variant="secondary" className="text-xs">{selectedTicket.customerPlan}</Badge></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Signup</span><span>{selectedTicket.customerSignup}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Tickets</span><span>{selectedTicket.customerTickets}</span></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm">Ticket Info</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Category</span><span>{selectedTicket.category}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Created</span><span>{selectedTicket.created}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-muted-foreground">Updated</span><span>{selectedTicket.lastUpdate}</span></div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Canned Responses Dialog */}
        <Dialog open={cannedOpen} onOpenChange={setCannedOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Canned Responses</DialogTitle></DialogHeader>
            <div className="space-y-2">
              {CANNED_RESPONSES.map((cr, i) => (
                <div key={i} className="p-3 rounded-md border cursor-pointer hover:bg-muted transition-colors" onClick={() => { setReply(cr); setCannedOpen(false); }}>
                  <p className="text-sm">{cr}</p>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ── Ticket List View ────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-muted-foreground text-sm">Manage and respond to user support requests.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Tickets", value: stats.total, icon: LifeBuoy },
          { label: "Open Tickets", value: stats.open, icon: AlertTriangle },
          { label: "Resolved Tickets", value: stats.resolved, icon: TicketCheck },
          { label: "Avg Response Time", value: stats.avgResponse, icon: Timer },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{s.value}</div></CardContent>
          </Card>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, or ticket ID..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[150px] h-9 text-xs"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-[130px] h-9 text-xs capitalize"><SelectValue placeholder="All Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              {PRIORITIES.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterAgent} onValueChange={setFilterAgent}>
            <SelectTrigger className="w-[140px] h-9 text-xs"><SelectValue placeholder="Assigned Agent" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Agents</SelectItem>
              {AGENTS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[160px] h-9 text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tickets Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Subject</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">User</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Category</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Priority</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Assigned To</th>
                  <th className="text-left p-3 font-medium text-muted-foreground hidden xl:table-cell">Updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No tickets found.</td></tr>
                )}
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b hover:bg-muted/50 cursor-pointer transition-colors" onClick={() => setSelectedTicket(t)}>
                    <td className="p-3 font-medium">#{t.id}</td>
                    <td className="p-3 max-w-[200px] truncate">{t.subject}</td>
                    <td className="p-3 hidden sm:table-cell text-muted-foreground">{t.user}</td>
                    <td className="p-3 hidden md:table-cell"><Badge variant="outline" className="text-xs">{t.category}</Badge></td>
                    <td className="p-3"><Badge variant="outline" className={STATUS_COLORS[t.status] + " text-xs"}>{STATUS_LABEL[t.status]}</Badge></td>
                    <td className="p-3 hidden lg:table-cell"><Badge variant="outline" className={PRIORITY_COLORS[t.priority] + " capitalize text-xs"}>{t.priority}</Badge></td>
                    <td className="p-3 hidden lg:table-cell text-muted-foreground">{t.assignedTo || "—"}</td>
                    <td className="p-3 hidden xl:table-cell text-muted-foreground">{t.lastUpdate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
