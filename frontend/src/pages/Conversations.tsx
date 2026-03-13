import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuSub,
  DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
  Search, Send, Phone, MessageCircle, Home, Paperclip,
  Bot, BotOff, UserPlus, FileText, Image, File, StickyNote, ExternalLink,
  MoreVertical, Tag, X, Filter, ChevronRight, ArrowLeft, Info, Trash2, CheckCheck, Archive
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import PropertyCardModal from "@/components/chat/PropertyCardModal";
import ScheduleMeetingModal from "@/components/chat/ScheduleMeetingModal";
import LeadQualificationPanel from "@/components/chat/LeadQualificationPanel";
import InternalNotes from "@/components/chat/InternalNotes";
import ChatAttachmentMenu from "@/components/chat/ChatAttachmentMenu";
import ChatSearchModal from "@/components/chat/ChatSearchModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLeadStatuses } from "@/contexts/LeadStatusContext";
import { toast } from "@/hooks/use-toast";
import { useTeam } from "@/contexts/TeamContext";

// --- Data ---
const initialContactsData = [
  { id: 0, name: "Sample Lead", phone: "+91 0000000000", lastMsg: "Sample message", time: "now", channel: "whatsapp", unread: 0, source: "WhatsApp" },
];

type MessageType = "text" | "property" | "file" | "system";

interface ChatMessage {
  id: number;
  from: string;
  text: string;
  time: string;
  type: MessageType;
  property?: { title: string; location: string; price: string; sqft?: string };
  file?: { name: string; type: string; size: string };
}

// Per-contact message data
const initialContactMessages: Record<number, ChatMessage[]> = {};

const channelColors: Record<string, string> = {
  whatsapp: "bg-success/10 text-success",
  instagram: "bg-chart-5/10 text-chart-5",
  facebook: "bg-primary/10 text-primary",
  email: "bg-warning/10 text-warning",
};

// teamMembers is now derived from TeamContext inside the component

const suggestedReplies = [
  "Can you share your budget range?",
  "Would you like to schedule a visit?",
  "I can send details for this.",
  "What's your preferred option?",
  "Are you looking for something specific?",
];

const sourceFilterOptions = [
  { value: "all", label: "All Sources" },
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Instagram", label: "Instagram" },
  { value: "Facebook", label: "Facebook" },
  { value: "Website", label: "Website" },
];

export default function Conversations() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const { statuses } = useLeadStatuses();
  const { members } = useTeam();
  const teamMembers = members
    .filter((m) => m.status === "active")
    .map((m) => ({ name: m.name.split(" ")[0], role: m.department }));

  const [contactsData, setContactsData] = useState(initialContactsData);
  const initialContact = (location.state as any)?.openContactIndex ?? 0;
  const [selected, setSelected] = useState(initialContact);
  const [mobileView, setMobileView] = useState<"list" | "chat">(initialContact > 0 && isMobile ? "chat" : "list");
  const [showLeadInfoSheet, setShowLeadInfoSheet] = useState(false);
  // Per-contact messages state
  const [contactMessages, setContactMessages] = useState<Record<number, ChatMessage[]>>(initialContactMessages);
  const safeSelected = Math.max(0, Math.min(selected, Math.max(0, contactsData.length - 1)));
  const chatMessages = contactMessages[safeSelected] || [];
  const setChatMessages = useCallback((updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setContactMessages(prev => ({
      ...prev,
      [safeSelected]: typeof updater === "function" ? updater(prev[safeSelected] || []) : updater,
    }));
  }, [safeSelected]);

  const [inputValue, setInputValue] = useState("");
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [aiEnabled, setAiEnabled] = useState<Record<number, boolean>>({});
  const [assignments, setAssignments] = useState<Record<number, string>>({});
  const [chatStatuses, setChatStatuses] = useState<Record<number, string>>({});
  const [rightTab, setRightTab] = useState<"lead" | "notes">("lead");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatusValue, setFilterStatusValue] = useState("all");
  const [filterSourceValue, setFilterSourceValue] = useState("all");
  const [highlightedMsg, setHighlightedMsg] = useState<number | null>(null);
  const [mobileSubmenu, setMobileSubmenu] = useState<"status" | "assign" | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // Mobile multi-select
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedChats, setSelectedChats] = useState<Set<number>>(new Set());
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { scrollToBottom(); }, [chatMessages]);
  useEffect(() => { if (highlightedMsg) { const t = setTimeout(() => setHighlightedMsg(null), 2000); return () => clearTimeout(t); } }, [highlightedMsg]);

  useEffect(() => {
    const fetchLeadsForContacts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/leads`, { headers: authHeaders() });
        if (!res.ok) return;

        const json = await res.json();
        const raw = Array.isArray(json)
          ? json
          : Array.isArray((json as any)?.data)
            ? (json as any).data
            : [];

        if (!Array.isArray(raw) || raw.length === 0) return;

        const mapped = raw.map((l: any) => ({
          id: l.id,
          name: l.name || "Unknown",
          phone: l.phone_no || l.phone || "",
          lastMsg: "",
          time: "",
          channel: ((l.source || l.platform || "whatsapp") + "").toLowerCase().replace(" ", ""),
          unread: 0,
          source: l.source || "WhatsApp",
        }));
        setContactsData(mapped);
        setSelected(0);
      } catch {
        // keep initial mock contacts
      }
    };
    fetchLeadsForContacts();
  }, [API_URL]);

  useEffect(() => {
    if (initialContact > 0 && contactsData.length > 0) {
      const idx = contactsData.findIndex((c) => c.id === initialContact);
      if (idx >= 0) {
        setSelected(idx);
        if (isMobile) setMobileView("chat");
      }
    }
  }, [initialContact, contactsData, isMobile]);

  useEffect(() => {
    if (contactsData.length > 0 && selected >= contactsData.length) {
      setSelected(Math.max(0, contactsData.length - 1));
    }
  }, [contactsData.length, selected]);

  const loadConversations = useCallback(async () => {
    const contact = contactsData[safeSelected];
    if (!contact) return;
    try {
      const res = await fetch(`${API_URL}/api/conversations/${contact.id}`, { headers: authHeaders() });
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows)) return;
        const msgs: ChatMessage[] = rows.map((r: any) => {
          const att = r.attachments;
          const parsedAtt = Array.isArray(att) ? att : (typeof att === "object" && att ? [att] : []);
          const firstAtt = parsedAtt.length > 0 ? parsedAtt[0] : null;
          const hasAtt = !!firstAtt;
          return {
            id: r.id,
            from: r.sender === "contact" ? "contact" : "ai",
            text: r.message || "",
            time: r.timestamp ? new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
            type: hasAtt ? "file" : "text",
            file: firstAtt ? { name: firstAtt.url || firstAtt.file_url || "Attachment", type: firstAtt.type || "image", size: "" } : undefined,
          };
        });
      setContactMessages((prev) => ({ ...prev, [safeSelected]: msgs }));
    } catch {
      // ignore, keep local state
    }
  }, [API_URL, contactsData, safeSelected]);

  useEffect(() => {
    if (contactsData.length > 0) loadConversations();
  }, [contactsData.length, safeSelected, loadConversations]);

  useEffect(() => {
    if (contactsData.length === 0) return;
    const interval = setInterval(loadConversations, 5000);
    return () => clearInterval(interval);
  }, [loadConversations, contactsData.length]);

  const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const filteredContacts = useMemo(() => {
    let list = [...contactsData];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.lastMsg || "").toLowerCase().includes(q)
      );
    }
    if (filterStatusValue !== "all") {
      list = list.filter((c) => {
        const origIdx = contactsData.findIndex((o) => o.id === c.id);
        if (origIdx < 0) return false;
        if (filterStatusValue === "assigned") return !!assignments[origIdx];
        if (filterStatusValue === "unassigned") return !assignments[origIdx];
        return chatStatuses[origIdx] === filterStatusValue;
      });
    }
    if (filterSourceValue !== "all") {
      list = list.filter((c) => (c.source || "") === filterSourceValue);
    }
    return list;
  }, [contactsData, searchQuery, filterStatusValue, filterSourceValue, chatStatuses, assignments]);

  const handleSend = async (text?: string) => {
    const msg = (text || inputValue).trim();
    if (!msg) return;
    const contact = contactsData[safeSelected];
    setChatMessages((prev) => [...prev, { id: Date.now(), from: "ai", text: msg, time: now(), type: "text" }]);
    setInputValue("");
    if (contact) {
      try {
        await fetch(`${API_URL}/api/conversations`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ lead_id: contact.id, message: msg, sender: "agent" }),
        });
      } catch {
        // ignore
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handlePropertySelect = async (property: { title: string; location: string; price: string; sqft?: string }) => {
    const contact = contactsData[safeSelected];
    setChatMessages((prev) => [...prev, {
      id: Date.now(), from: "ai", text: "", time: now(), type: "property",
      property: { title: property.title, location: property.location, price: property.price, sqft: property.sqft },
    }]);
    if (contact) {
      try {
        await fetch(`${API_URL}/api/conversations`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            lead_id: contact.id,
            message: `Property sent: ${property.title} - ${property.location} (${property.price})`,
            sender: "system",
            attachments: { type: "property", property },
          }),
        });
      } catch {
        // ignore
      }
    }
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const fileType = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext) ? "image" : ["pdf"].includes(ext) ? "pdf" : "document";
    const contact = contactsData[safeSelected];
    setChatMessages((prev) => [...prev, {
      id: Date.now(), from: "ai", text: "", time: now(), type: "file",
      file: { name: file.name, type: fileType, size: `${(file.size / 1024).toFixed(1)} KB` },
    }]);
    if (contact) {
      try {
        await fetch(`${API_URL}/api/conversations`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            lead_id: contact.id,
            message: `File attached: ${file.name}`,
            sender: "system",
            attachments: { type: "file", name: file.name, size: file.size, mime: file.type },
          }),
        });
      } catch {
        // ignore
      }
    }
    e.target.value = "";
  };

  const handleSchedule = async (details: { property: string; date: string; time: string }) => {
    const dateObj = new Date(details.date);
    const dayName = dateObj.toLocaleDateString("en-US", { weekday: "long" });
    const contact = contactsData[safeSelected];
    const text = `📅 Visit scheduled for ${dayName} at ${details.time} — ${details.property}`;
    setChatMessages((prev) => [...prev, {
      id: Date.now(), from: "ai", text, time: now(), type: "system",
    }]);
    if (contact) {
      try {
        await fetch(`${API_URL}/api/conversations`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            lead_id: contact.id,
            message: text,
            sender: "system",
            attachments: { type: "visit", details },
          }),
        });
      } catch {
        // ignore
      }
    }
  };

  const handleSelectContact = (idx: number) => {
    if (idx < 0 || idx >= contactsData.length) return;
    if (multiSelectMode) {
      toggleChatSelection(idx);
      return;
    }
    setSelected(idx);
    // Reset unread count for the selected contact
    setContactsData(prev => prev.map((c, i) => i === idx ? { ...c, unread: 0 } : c));
    if (isMobile) setMobileView("chat");
  };

  // Mobile long press handlers
  const handleLongPressStart = (idx: number) => {
    if (!isMobile) return;
    longPressTimer.current = setTimeout(() => {
      setMultiSelectMode(true);
      setSelectedChats(new Set([idx]));
    }, 500);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const toggleChatSelection = (idx: number) => {
    setSelectedChats(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      if (next.size === 0) setMultiSelectMode(false);
      return next;
    });
  };

  const handleMultiAction = (action: string) => {
    const count = selectedChats.size;
    toast({ title: `${action}`, description: `${count} conversation${count > 1 ? "s" : ""} ${action.toLowerCase()}.` });
    setSelectedChats(new Set());
    setMultiSelectMode(false);
  };

  const contact = contactsData[safeSelected] ?? null;
  const currentStatus = statuses?.find((s) => s.value === (chatStatuses[safeSelected] || "new_lead"));
  const isAiOn = aiEnabled[safeSelected] ?? true;


  const renderMessage = (m: ChatMessage) => {
    const isHighlighted = highlightedMsg === m.id;
    const highlightClass = isHighlighted ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "";

    if (m.type === "property" && m.property) {
      return (
        <div className={`flex ${m.from === "ai" ? "justify-end" : "justify-start"}`}>
          <Card className={`max-w-[75%] md:max-w-[280px] overflow-hidden shadow-sm ${highlightClass}`}>
            <div className="h-28 bg-primary/10 flex items-center justify-center">
              <Home className="h-10 w-10 text-primary/40" />
            </div>
            <div className="p-3 space-y-1">
              <p className="font-semibold text-sm text-foreground">{m.property.title}</p>
              <p className="text-xs text-muted-foreground">{m.property.location} {m.property.sqft && `· ${m.property.sqft}`}</p>
              <p className="text-sm font-bold text-primary">{m.property.price}</p>
              <Button variant="outline" size="sm" className="w-full mt-2 text-xs gap-1">
                <ExternalLink className="h-3 w-3" /> View Details
              </Button>
            </div>
            <p className="text-xs px-3 pb-2 text-muted-foreground">{m.time}</p>
          </Card>
        </div>
      );
    }

    if (m.type === "file" && m.file) {
      const Icon = m.file.type === "image" ? Image : m.file.type === "pdf" ? FileText : File;
      return (
        <div className={`flex ${m.from === "ai" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[75%] md:max-w-[70%] rounded-2xl p-3 bg-primary text-primary-foreground ${highlightClass}`}>
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary-foreground/20 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{m.file.name}</p>
                <p className="text-xs opacity-70">{m.file.size}</p>
              </div>
            </div>
            <p className="text-xs opacity-70 mt-1">{m.time}</p>
          </div>
        </div>
      );
    }

    if (m.type === "system") {
      return (
        <div className="flex justify-center">
          <div className={`bg-muted/50 border border-border rounded-full px-4 py-1.5 text-xs text-muted-foreground ${highlightClass}`}>
            {m.text}
          </div>
        </div>
      );
    }

    return (
      <div className={`flex ${m.from === "ai" ? "justify-end" : "justify-start"}`}>
        <div className={`max-w-[75%] md:max-w-[70%] rounded-2xl p-3 text-sm break-words ${
          m.from === "ai" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        } ${highlightClass}`}>
          {m.from === "ai" && (
            <p className="text-xs opacity-70 mb-1 flex items-center gap-1">
              <MessageCircle className="h-3 w-3" />{isAiOn ? "AI Agent" : "Agent"}
            </p>
          )}
          <p className="whitespace-pre-wrap">{m.text}</p>
          <p className={`text-xs mt-1 ${m.from === "ai" ? "opacity-70" : "text-muted-foreground"}`}>{m.time}</p>
        </div>
      </div>
    );
  };

  // --- Contact List Panel ---
  const contactListPanel = (
    <Card className={`shadow-brand-sm flex flex-col ${isMobile ? "h-full" : "lg:col-span-3"}`}>
      <div className="p-3 border-b border-border space-y-2">
        {/* Multi-select action bar */}
        {multiSelectMode && isMobile ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setMultiSelectMode(false); setSelectedChats(new Set()); }}>
                <X className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium text-foreground">{selectedChats.size} selected</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs" onClick={() => handleMultiAction("Deleted")}>
                <Trash2 className="h-3.5 w-3.5" />Delete
              </Button>
              <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs" onClick={() => handleMultiAction("Marked as Read")}>
                <CheckCheck className="h-3.5 w-3.5" />Read
              </Button>
              <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs" onClick={() => handleMultiAction("Archived")}>
                <Archive className="h-3.5 w-3.5" />Archive
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                className="pl-9 pr-8 h-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                </button>
              )}
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9 shrink-0 relative">
                  <Filter className="h-4 w-4" />
                  {(filterStatusValue !== "all" || filterSourceValue !== "all") && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-primary" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 space-y-4" align="end">
                <div className="space-y-2">
                  <Label className="text-xs">Lead Source</Label>
                  <Select value={filterSourceValue} onValueChange={setFilterSourceValue}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {sourceFilterOptions.map((f) => (
                        <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Lead Status</Label>
                  <Select value={filterStatusValue} onValueChange={setFilterStatusValue}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {statuses.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.emoji} {s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => { setFilterSourceValue("all"); setFilterStatusValue("all"); }}>Clear Filters</Button>
              </PopoverContent>
            </Popover>
          </div>
        )}
        {!multiSelectMode && (filterStatusValue !== "all" || filterSourceValue !== "all") && (
          <div className="flex items-center gap-1 flex-wrap">
            {filterStatusValue !== "all" && (
              <Badge variant="secondary" className="text-xs gap-1">
                {statuses.find((s) => s.value === filterStatusValue)?.label || filterStatusValue}
                <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterStatusValue("all")} />
              </Badge>
            )}
            {filterSourceValue !== "all" && (
              <Badge variant="secondary" className="text-xs gap-1">
                {filterSourceValue}
                <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterSourceValue("all")} />
              </Badge>
            )}
          </div>
        )}
      </div>
      <ScrollArea className="flex-1">
        {filteredContacts.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8">No conversations found</p>
        ) : (
          filteredContacts.map((c) => {
            const origIdx = contactsData.findIndex((o) => o.id === c.id);
            if (origIdx < 0) return null;
            const cStatus = statuses.find((s) => s.value === chatStatuses[origIdx]);
            const isSelected = multiSelectMode && selectedChats.has(origIdx);
            return (
              <div
                key={c.id}
                onClick={() => handleSelectContact(origIdx)}
                onTouchStart={() => handleLongPressStart(origIdx)}
                onTouchEnd={handleLongPressEnd}
                onTouchCancel={handleLongPressEnd}
                className={`flex items-center gap-3 p-3 cursor-pointer border-b border-border/50 transition-colors ${
                  isSelected ? "bg-primary/10" : origIdx === selected && !isMobile ? "bg-sidebar-accent" : "hover:bg-muted/50"
                }`}
              >
                {multiSelectMode && isMobile && (
                  <Checkbox checked={isSelected} className="shrink-0" />
                )}
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-foreground">{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.time}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-xs text-muted-foreground truncate">{c.lastMsg}</p>
                    {c.unread > 0 && (
                      <span className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center shrink-0">
                        {c.unread}
                      </span>
                    )}
                  </div>
                  {cStatus && (
                    <Badge variant="outline" className={`text-[9px] px-1 py-0 mt-1 ${cStatus.color}`}>
                      {cStatus.emoji} {cStatus.label}
                    </Badge>
                  )}
                </div>
              </div>
            );
          })
        )}
      </ScrollArea>
    </Card>
  );

  // --- Chat Area Panel ---
  const chatAreaPanel = (
    <Card className={`shadow-brand-sm flex flex-col overflow-hidden ${isMobile ? "h-full" : "lg:col-span-6"}`}>
      {!contact ? (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm p-8">
          Select a conversation
        </div>
      ) : (
      <>
      {/* Chat Header */}
      <div className="p-2 md:p-3 border-b border-border space-y-1.5 md:space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
            {isMobile && (
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setMobileView("list")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <div className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm shrink-0">
              {(contact.name || "?").charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 md:gap-2">
                <p className="font-medium text-sm text-foreground truncate">{contact.name || "Unknown"}</p>
                {!isMobile && (
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 shrink-0 ${channelColors[contact.channel]}`}>
                    {contact.channel}
                  </Badge>
                )}
                {!isMobile && currentStatus && (
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 shrink-0 ${currentStatus.color}`}>
                    {currentStatus.emoji} {currentStatus.label}
                  </Badge>
                )}
              </div>
              {!isMobile && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-muted-foreground">{contact.phone}</span>
                  {assignments[safeSelected] && (
                    <span className="text-[10px] text-muted-foreground">· Assigned to {assignments[safeSelected]}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <div className="flex items-center gap-1 mr-0.5 md:mr-1">
              <span className="text-[10px] text-muted-foreground font-medium">AI</span>
              <Switch
                checked={isAiOn}
                onCheckedChange={(v) => setAiEnabled((p) => ({ ...p, [safeSelected]: v }))}
                className="h-5 w-9 data-[state=checked]:bg-success data-[state=unchecked]:bg-muted-foreground/30"
              />
            </div>

            {isMobile && (
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowLeadInfoSheet(true)}>
                <Info className="h-4 w-4" />
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-52 z-[60]">
                <DropdownMenuItem onClick={() => window.open(`tel:${contact.phone}`)} className="gap-2">
                  <Phone className="h-4 w-4" /> Call Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowSearchModal(true)} className="gap-2">
                  <Search className="h-4 w-4" /> Search Chat
                </DropdownMenuItem>
                <DropdownMenuSeparator />

                {isMobile ? (
                  <>
                    <DropdownMenuItem
                      className="gap-2"
                      onSelect={(e) => { e.preventDefault(); setMobileSubmenu((p) => p === "status" ? null : "status"); }}
                    >
                      <Tag className="h-4 w-4" /> Chat Status <ChevronRight className={`ml-auto h-4 w-4 transition-transform ${mobileSubmenu === "status" ? "rotate-90" : ""}`} />
                    </DropdownMenuItem>
                    {mobileSubmenu === "status" && (statuses || []).map((s) => (
                      <DropdownMenuItem
                        key={s.value}
                        onClick={() => { setChatStatuses((p) => ({ ...p, [safeSelected]: s.value })); setMobileSubmenu(null); }}
                        className={`pl-8 gap-2 ${chatStatuses[safeSelected] === s.value ? "bg-accent" : ""}`}
                      >
                        {s.emoji} {s.label}
                      </DropdownMenuItem>
                    ))}
                  </>
                ) : (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="gap-2">
                      <Tag className="h-4 w-4" /> Chat Status
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="w-48 z-[70]">
                        {(statuses || []).map((s) => (
                          <DropdownMenuItem
                            key={s.value}
                            onClick={() => setChatStatuses((p) => ({ ...p, [safeSelected]: s.value }))}
                            className={chatStatuses[safeSelected] === s.value ? "bg-accent" : ""}
                          >
                            {s.emoji} {s.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                )}

                {isMobile ? (
                  <>
                    <DropdownMenuItem
                      className="gap-2"
                      onSelect={(e) => { e.preventDefault(); setMobileSubmenu((p) => p === "assign" ? null : "assign"); }}
                    >
                      <UserPlus className="h-4 w-4" /> Assign Chat <ChevronRight className={`ml-auto h-4 w-4 transition-transform ${mobileSubmenu === "assign" ? "rotate-90" : ""}`} />
                    </DropdownMenuItem>
                    {mobileSubmenu === "assign" && (
                      <>
                        {(teamMembers || []).map((m) => (
                          <DropdownMenuItem
                            key={m.name}
                            onClick={() => { setAssignments((p) => ({ ...p, [safeSelected]: `${m.name} (${m.role})` })); setMobileSubmenu(null); }}
                            className={`pl-8 ${assignments[safeSelected]?.startsWith(m.name) ? "bg-accent" : ""}`}
                          >
                            {m.name} — {m.role}
                          </DropdownMenuItem>
                        ))}
                        {assignments[safeSelected] && (
                          <DropdownMenuItem
                            onClick={() => { setAssignments((p) => { const n = { ...p }; delete n[safeSelected]; return n; }); setMobileSubmenu(null); }}
                            className="pl-8"
                          >
                            Remove Assignment
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="gap-2">
                      <UserPlus className="h-4 w-4" /> Assign Chat
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="z-[70]">
                        {(teamMembers || []).map((m) => (
                          <DropdownMenuItem
                            key={m.name}
                            onClick={() => setAssignments((p) => ({ ...p, [safeSelected]: `${m.name} (${m.role})` }))}
                            className={assignments[safeSelected]?.startsWith(m.name) ? "bg-accent" : ""}
                          >
                            {m.name} — {m.role}
                          </DropdownMenuItem>
                        ))}
                        {assignments[safeSelected] && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setAssignments((p) => { const n = { ...p }; delete n[safeSelected]; return n; })}>
                              Remove Assignment
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                )}

              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="space-y-4 p-3 md:p-4 overflow-hidden">
          {chatMessages.map((m) => <div key={m.id}>{renderMessage(m)}</div>)}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Suggested Replies - only when AI is OFF */}
      {!isAiOn && (
        <div
          ref={suggestionsRef}
          className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <span className="shrink-0 text-[10px] text-muted-foreground flex items-center mr-1">✨ AI Suggestions:</span>
          {suggestedReplies.map((s) => (
            <button
              key={s}
              onClick={() => handleSend(s)}
              className="shrink-0 text-xs bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 rounded-full px-3.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-2">
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileAttach} accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx" />
          <ChatAttachmentMenu
            onFileAttach={() => fileInputRef.current?.click()}
            onSendProperty={() => setShowPropertyModal(true)}
            onScheduleVisit={() => setShowScheduleModal(true)}
          />
          <Input
            placeholder="Type a message..."
            className="flex-1 h-9"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button size="icon" className="h-9 w-9 shrink-0 rounded-full" onClick={() => handleSend()} disabled={!inputValue.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
      </>
      )}
    </Card>
  );

  // --- Right Panel (desktop only) ---
  const rightPanel = (
    <div className="lg:col-span-3 flex flex-col gap-4 h-full">
      <Tabs value={rightTab} onValueChange={(v) => setRightTab(v as "lead" | "notes")} className="flex flex-col h-full">
        <TabsList className="w-full shrink-0">
          <TabsTrigger value="lead" className="flex-1 text-xs">Lead Info</TabsTrigger>
          <TabsTrigger value="notes" className="flex-1 text-xs gap-1">
            <StickyNote className="h-3 w-3" /> Notes
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lead" className="flex-1 mt-2 overflow-hidden">
          <LeadQualificationPanel leadId={contact?.id ?? null} lead={contact} />
        </TabsContent>
        <TabsContent value="notes" className="flex-1 mt-2 overflow-hidden">
          <Card className="shadow-brand-sm h-full">
            <InternalNotes leadId={contact?.id ?? null} />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );

  // --- Mobile Lead Info Sheet ---
  const leadInfoSheet = (
    <Sheet open={showLeadInfoSheet} onOpenChange={setShowLeadInfoSheet}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
        <SheetHeader className="pb-2">
          <SheetTitle className="text-base">{contact.name} — Lead Info</SheetTitle>
        </SheetHeader>
        <Tabs value={rightTab} onValueChange={(v) => setRightTab(v as "lead" | "notes")} className="flex flex-col h-[calc(100%-3rem)]">
          <TabsList className="w-full shrink-0">
            <TabsTrigger value="lead" className="flex-1 text-xs">Lead Info</TabsTrigger>
            <TabsTrigger value="notes" className="flex-1 text-xs gap-1">
              <StickyNote className="h-3 w-3" /> Notes
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lead" className="flex-1 mt-2 overflow-auto">
            <LeadQualificationPanel leadId={contact?.id ?? null} lead={contact} />
          </TabsContent>
          <TabsContent value="notes" className="flex-1 mt-2 overflow-auto">
            <InternalNotes leadId={contact?.id ?? null} />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );

  // --- MOBILE LAYOUT ---
  if (isMobile) {
    return (
      <div className="animate-fade-in h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
        {mobileView === "list" && <h1 className="text-xl font-bold text-foreground mb-3">Conversations</h1>}
        <div className="flex-1 min-h-0 overflow-hidden">
          {mobileView === "list" ? contactListPanel : chatAreaPanel}
        </div>
        {leadInfoSheet}
        <PropertyCardModal open={showPropertyModal} onClose={() => setShowPropertyModal(false)} onSelect={handlePropertySelect} />
        <ScheduleMeetingModal open={showScheduleModal} onClose={() => setShowScheduleModal(false)} onSchedule={handleSchedule} />
        <ChatSearchModal open={showSearchModal} onClose={() => setShowSearchModal(false)} messages={chatMessages} onHighlight={setHighlightedMsg} />
      </div>
    );
  }

  // --- DESKTOP LAYOUT ---
  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Conversations</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-12rem)]">
        {contactListPanel}
        {chatAreaPanel}
        {rightPanel}
      </div>

      <PropertyCardModal open={showPropertyModal} onClose={() => setShowPropertyModal(false)} onSelect={handlePropertySelect} />
      <ScheduleMeetingModal open={showScheduleModal} onClose={() => setShowScheduleModal(false)} onSchedule={handleSchedule} />
      <ChatSearchModal open={showSearchModal} onClose={() => setShowSearchModal(false)} messages={chatMessages} onHighlight={setHighlightedMsg} />
    </div>
  );
}
