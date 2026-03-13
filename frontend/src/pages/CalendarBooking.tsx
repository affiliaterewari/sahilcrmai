import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar as CalendarIcon, Clock, MapPin, Plus, User, Link2, Copy, RefreshCw, Phone, Video, Trash2, Palette } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useCalendar, type CalEvent } from "@/contexts/CalendarContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isEqual, parseISO, addDays } from "date-fns";

type ViewMode = "day" | "week" | "month";
type EventStatus = CalEvent["status"];
type EventType = CalEvent["type"];

interface CustomEventType {
  value: string;
  label: string;
  color: string;
  isCustom?: boolean;
}

const typeColors: Record<string, string> = {
  visit: "bg-primary/10 text-primary border-primary/20",
  call: "bg-info/10 text-info border-info/20",
  meeting: "bg-success/10 text-success border-success/20",
  task: "bg-warning/10 text-warning border-warning/20",
  zoom: "bg-chart-5/10 text-chart-5 border-chart-5/20",
};

const statusColors: Record<EventStatus, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-success/10 text-success border-success/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  rescheduled: "bg-warning/10 text-warning border-warning/20",
};

const businessCalendarConfig: Record<string, {
  subtitle: string;
  itemLabel: string;
  itemPlaceholder: string;
  itemIcon: string;
  mockItems: string[];
  mockLeads: string[];
  typeLabels: Record<string, string>;
}> = {
  real_estate: {
    subtitle: "Manage site visits, calls, and appointments.",
    itemLabel: "Property",
    itemPlaceholder: "Select Property",
    itemIcon: "🏠",
    mockItems: ["3BHK Apartment – Andheri West", "2BHK Flat – Bandra East", "4BHK Villa – Powai", "1BHK Studio – Goregaon West", "Villa – Juhu"],
    mockLeads: ["Rahul Sharma", "Priya Patel", "Amit Kumar", "Sneha Reddy", "Vikram Singh", "Meera Joshi"],
    typeLabels: { visit: "Site Visit", call: "Call", meeting: "Meeting", task: "Task", zoom: "Zoom Meeting" },
  },
  car_dealership: {
    subtitle: "Manage test drives, calls, and appointments.",
    itemLabel: "Car",
    itemPlaceholder: "Select Car",
    itemIcon: "🚗",
    mockItems: ["Honda City 2026 – White", "Hyundai Creta – Black", "Maruti Brezza – Silver", "Tata Nexon EV – Blue", "BMW X5 – White", "Tata Harrier – Grey"],
    mockLeads: ["Aman Singh", "Raj Verma", "Sneha Reddy", "Vikram Singh", "Meera Joshi"],
    typeLabels: { visit: "Test Drive", call: "Call", meeting: "Car Consultation", task: "Task", zoom: "Zoom Meeting" },
  },
  travel_agency: {
    subtitle: "Manage travel consultations, meetings, and bookings.",
    itemLabel: "Tour Package",
    itemPlaceholder: "Select Tour Package",
    itemIcon: "✈️",
    mockItems: ["Dubai Tour Package", "Thailand Vacation", "Europe 10-Day Tour", "Bali Honeymoon Package", "Rajasthan Heritage Tour", "Kerala Backwaters Retreat"],
    mockLeads: ["Neha Gupta", "Arjun Mehta", "Sneha Reddy", "Vikram Singh", "Meera Joshi"],
    typeLabels: { visit: "Travel Consultation", call: "Call", meeting: "Tour Planning Meeting", task: "Service Booking", zoom: "Zoom Meeting" },
  },
  other: {
    subtitle: "Manage appointments, meetings, and service bookings.",
    itemLabel: "Product / Service",
    itemPlaceholder: "Select Product / Service",
    itemIcon: "💼",
    mockItems: ["Website Development", "Digital Marketing", "Graphic Design", "SEO Service"],
    mockLeads: ["Rohit Jain", "Priya Sharma", "Sneha Reddy", "Vikram Singh", "Meera Joshi"],
    typeLabels: { visit: "Client Appointment", call: "Call", meeting: "Service Consultation", task: "Service Booking", zoom: "Zoom Meeting" },
  },
};

const customColorOptions = [
  { label: "Red", value: "bg-destructive/10 text-destructive border-destructive/20" },
  { label: "Blue", value: "bg-primary/10 text-primary border-primary/20" },
  { label: "Green", value: "bg-success/10 text-success border-success/20" },
  { label: "Orange", value: "bg-warning/10 text-warning border-warning/20" },
  { label: "Purple", value: "bg-chart-5/10 text-chart-5 border-chart-5/20" },
  { label: "Teal", value: "bg-chart-3/10 text-chart-3 border-chart-3/20" },
];

function getConfig(bt?: string) {
  return businessCalendarConfig[bt || ""] || businessCalendarConfig.other;
}

export default function CalendarBooking() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const bt = user?.businessType;
  const config = getConfig(bt);
  const { events, addEvent, updateEvent, bookingUsername } = useCalendar();
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalEvent | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", date: "", time: "", client: "", location: "", type: "visit" as string, description: "", leadName: "", propertyName: "", phone: "", zoomLink: "", zoomMeetingId: "" });
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", time: "" });

  // Custom event types
  const [customEventTypes, setCustomEventTypes] = useState<CustomEventType[]>([]);
  const [createTypeOpen, setCreateTypeOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeColor, setNewTypeColor] = useState(customColorOptions[0].value);
  const [leadsForDropdown, setLeadsForDropdown] = useState<string[]>([]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const authHeaders = () => ({
    "Content-Type": "application/json",
    ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
  });

  useEffect(() => {
    fetch(`${API_URL}/api/leads`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const names = Array.isArray(data) ? data.map((l: any) => l.name || "").filter(Boolean) : [];
        setLeadsForDropdown(names.length > 0 ? names : getConfig(bt).mockLeads);
      })
      .catch(() => setLeadsForDropdown(getConfig(bt).mockLeads));
  }, [API_URL, bt]);

  const bookingLink = `localhost:8080/book/${bookingUsername}`;
  const leadOptions = leadsForDropdown.length > 0 ? leadsForDropdown : config.mockLeads;

  // All event types (default + custom)
  const allDefaultTypes = ["visit", "call", "meeting", "task", "zoom"];
  const allTypeLabels: Record<string, string> = {
    ...config.typeLabels,
    ...Object.fromEntries(customEventTypes.map((t) => [t.value, t.label])),
  };
  const allTypeColors: Record<string, string> = {
    ...typeColors,
    ...Object.fromEntries(customEventTypes.map((t) => [t.value, t.color])),
  };

  const getTypeLabel = (type: string) => allTypeLabels[type] || type;
  const getTypeColor = (type: string) => allTypeColors[type] || "bg-muted text-muted-foreground";

  // Dynamic button label based on type
  const getCreateButtonLabel = (type: string) => {
    switch (type) {
      case "task": return "Create Task";
      case "call": return "Schedule Call";
      case "meeting": return "Schedule Meeting";
      case "visit": return "Schedule Visit";
      case "zoom": return "Schedule Zoom Meeting";
      default: return `Schedule ${getTypeLabel(type)}`;
    }
  };

  const filteredEvents = useMemo(() => {
    let filtered = events;
    if (typeFilter !== "all") filtered = filtered.filter((e) => e.type === typeFilter);
    return filtered;
  }, [events, typeFilter]);

  const viewEvents = useMemo(() => {
    const dateStr = (d: Date) => format(d, "yyyy-MM-dd");
    if (viewMode === "day") return filteredEvents.filter((e) => e.date === dateStr(selectedDate));
    if (viewMode === "week") {
      const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
      const end = endOfWeek(selectedDate, { weekStartsOn: 1 });
      return filteredEvents.filter((e) => e.date >= dateStr(start) && e.date <= dateStr(end));
    }
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    return filteredEvents.filter((e) => e.date >= dateStr(start) && e.date <= dateStr(end));
  }, [filteredEvents, viewMode, selectedDate]);

  const groupedEvents = useMemo(() => {
    const groups: Record<string, CalEvent[]> = {};
    viewEvents.forEach((e) => { if (!groups[e.date]) groups[e.date] = []; groups[e.date].push(e); });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [viewEvents]);

  const weekDays = useMemo(() => {
    if (viewMode !== "week") return [];
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end: addDays(start, 6) });
  }, [viewMode, selectedDate]);

  const handleCreate = async () => {
    if (!form.date.trim() || !form.time.trim()) {
      toast({ title: "Validation Error", description: "Date and Time are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const autoTitle = form.title.trim() || `${getTypeLabel(form.type)} – ${form.propertyName || "Untitled"}`;
      let zoomLink = form.zoomLink || undefined;
      if (!zoomLink && (form.type === "meeting" || form.type === "call" || form.type === "zoom")) {
        zoomLink = `https://zoom.us/j/${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      }
      await addEvent({ ...form, title: autoTitle, status: "scheduled", type: form.type as EventType, zoomLink } as Omit<CalEvent, "id">);
      setCreateOpen(false);
      setForm({ title: "", date: "", time: "", client: "", location: "", type: "visit", description: "", leadName: "", propertyName: "", phone: "", zoomLink: "", zoomMeetingId: "" });
      toast({ title: "Event Scheduled", description: `"${autoTitle}" has been added.${zoomLink ? " Zoom meeting link generated." : ""}` });
    } catch {
      toast({ title: "Error", description: "Could not schedule event.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleReschedule = async () => {
    if (!selectedEvent || !rescheduleForm.date || !rescheduleForm.time) {
      toast({ title: "Validation Error", description: "New Date and Time are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    updateEvent(selectedEvent.id, { date: rescheduleForm.date, time: rescheduleForm.time, status: "rescheduled" });
    setSaving(false);
    setRescheduleOpen(false);
    toast({ title: "Event Rescheduled" });
  };

  const handleStatusChange = (id: number, status: EventStatus) => {
    updateEvent(id, { status });
    toast({ title: "Status Updated", description: `Event status changed to ${status}.` });
  };

  const openDetail = (e: CalEvent) => { setSelectedEvent(e); setDetailOpen(true); };
  const openReschedule = (e: CalEvent) => { setSelectedEvent(e); setRescheduleForm({ date: e.date, time: e.time }); setRescheduleOpen(true); };

  const navigate_dir = (dir: number) => {
    if (viewMode === "day") setSelectedDate((d) => addDays(d, dir));
    else if (viewMode === "week") setSelectedDate((d) => addDays(d, dir * 7));
    else setSelectedDate((d) => new Date(d.getFullYear(), d.getMonth() + dir, 1));
  };

  const viewLabel = () => {
    if (viewMode === "day") return format(selectedDate, "EEEE, MMM d, yyyy");
    if (viewMode === "week") {
      const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
      const end = endOfWeek(selectedDate, { weekStartsOn: 1 });
      return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
    }
    return format(selectedDate, "MMMM yyyy");
  };

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = parseISO(dateStr);
      const today = new Date();
      if (isEqual(new Date(d.getFullYear(), d.getMonth(), d.getDate()), new Date(today.getFullYear(), today.getMonth(), today.getDate()))) return "Today";
      const tomorrow = addDays(today, 1);
      if (isEqual(new Date(d.getFullYear(), d.getMonth(), d.getDate()), new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate()))) return "Tomorrow";
      return format(d, "EEE, MMM d");
    } catch { return dateStr; }
  };

  const handleCreateEventType = () => {
    if (!newTypeName.trim()) {
      toast({ title: "Validation Error", description: "Type name is required.", variant: "destructive" }); return;
    }
    const value = newTypeName.toLowerCase().replace(/\s+/g, "_");
    if (allDefaultTypes.includes(value) || customEventTypes.find((t) => t.value === value)) {
      toast({ title: "Duplicate", description: "Event type already exists.", variant: "destructive" }); return;
    }
    setCustomEventTypes((prev) => [...prev, { value, label: newTypeName, color: newTypeColor, isCustom: true }]);
    setCreateTypeOpen(false);
    setNewTypeName("");
    toast({ title: "Event Type Created", description: `"${newTypeName}" type added.` });
  };

  const handleDeleteEventType = (value: string) => {
    setCustomEventTypes((prev) => prev.filter((t) => t.value !== value));
    toast({ title: "Event Type Deleted" });
  };

  // Navigate to leads page (mock - just show toast for now if no direct lead page with detail)
  const handleLeadClick = (leadName: string) => {
    navigate("/leads", { state: { searchLead: leadName, openLead: true } });
  };

  const handleProductClick = (productName: string) => {
    switch (bt) {
      case "real_estate":
        navigate("/properties", { state: { searchProduct: productName } });
        break;
      case "car_dealership":
        navigate("/cars", { state: { searchProduct: productName } });
        break;
      case "travel_agency":
        navigate("/travel-packages", { state: { searchProduct: productName } });
        break;
      default:
        navigate("/products-services", { state: { searchProduct: productName } });
        break;
    }
  };

  const todayCount = events.filter((e) => e.date === format(new Date(), "yyyy-MM-dd")).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Calendar & Bookings</h1>
          <p className="text-muted-foreground">{config.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />New Event
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as ViewMode)} className="border rounded-lg p-0.5 bg-muted">
          <ToggleGroupItem value="day" className="text-xs px-3 h-8 data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md">Day</ToggleGroupItem>
          <ToggleGroupItem value="week" className="text-xs px-3 h-8 data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md">Week</ToggleGroupItem>
          <ToggleGroupItem value="month" className="text-xs px-3 h-8 data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md">Month</ToggleGroupItem>
        </ToggleGroup>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate_dir(-1)}>←</Button>
          <span className="text-sm font-medium text-foreground min-w-[180px] text-center">{viewLabel()}</span>
          <Button variant="outline" size="sm" onClick={() => navigate_dir(1)}>→</Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedDate(new Date())}>Today</Button>
        </div>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filter by type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {allDefaultTypes.map((t) => (
              <SelectItem key={t} value={t}>{getTypeLabel(t)}</SelectItem>
            ))}
            {customEventTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Calendar Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
          {viewMode === "week" && weekDays.length > 0 && (
            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((d) => (
                <div
                  key={d.toISOString()}
                  className={`text-center text-xs font-medium p-2 rounded-lg cursor-pointer transition-colors ${
                    format(d, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                  onClick={() => { setSelectedDate(d); setViewMode("day"); }}
                >
                  <div>{format(d, "EEE")}</div>
                  <div className="text-lg font-semibold">{format(d, "d")}</div>
                </div>
              ))}
            </div>
          )}

          {groupedEvents.length === 0 ? (
            <Card className="shadow-brand-sm">
              <CardContent className="p-8 text-center text-muted-foreground">
                No events found for this period.
              </CardContent>
            </Card>
          ) : (
            groupedEvents.map(([date, evts]) => (
              <div key={date} className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground px-1">{formatDateLabel(date)}</h3>
                {evts.map((e) => (
                  <Card key={e.id} className="shadow-brand-sm hover:shadow-brand-md transition-shadow cursor-pointer" onClick={() => openDetail(e)}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-muted flex flex-col items-center justify-center shrink-0">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-[10px] font-medium text-foreground mt-0.5">{format(parseISO(e.date), "MMM d")}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium text-foreground">{e.title}</h3>
                          <Badge variant="outline" className={getTypeColor(e.type)}>{getTypeLabel(e.type)}</Badge>
                          <Badge variant="outline" className={statusColors[e.status]}>{e.status}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{e.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{e.location}</span>
                          <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{e.client}</span>
                        </div>
                        {(e.leadName || e.propertyName) && (
                          <div className="flex items-center gap-3 mt-1.5 text-xs">
                            {e.leadName && (
                              <button
                                className="text-primary hover:underline"
                                onClick={(ev) => { ev.stopPropagation(); handleLeadClick(e.leadName!); }}
                              >Lead: {e.leadName}</button>
                            )}
                            {e.propertyName && (
                              <button
                                className="text-primary hover:underline"
                                onClick={(ev) => { ev.stopPropagation(); handleProductClick(e.propertyName!); }}
                              >{config.itemIcon} {config.itemLabel}: {e.propertyName}</button>
                            )}
                          </div>
                        )}
                        {e.zoomLink && (
                          <div className="flex items-center gap-1 mt-1 text-xs">
                            <Link2 className="h-3 w-3 text-primary" />
                            <a href={e.zoomLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" onClick={(ev) => ev.stopPropagation()}>
                              Join Zoom Meeting
                            </a>
                          </div>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" className="shrink-0" onClick={(ev) => { ev.stopPropagation(); openReschedule(e); }}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="shadow-brand-sm">
            <CardHeader><CardTitle className="text-base">Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Today's Events", value: todayCount },
                { label: "Scheduled", value: events.filter((e) => e.status === "scheduled").length },
                { label: "Completed", value: events.filter((e) => e.status === "completed").length },
                { label: "Rescheduled", value: events.filter((e) => e.status === "rescheduled").length },
                { label: "Total Events", value: events.length },
              ].map((s) => (
                <div key={s.label} className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                  <span className="font-semibold text-foreground">{s.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="shadow-brand-sm">
            <CardHeader><CardTitle className="text-base">Booking Link</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-2">Share with clients for self-booking:</p>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1.5 rounded flex-1 truncate">{bookingLink}</code>
                <Button variant="outline" size="icon" className="shrink-0 h-8 w-8" onClick={() => { navigator.clipboard.writeText(`http://${bookingLink}`); toast({ title: "Copied!" }); }}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Event Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule Event</DialogTitle>
            <DialogDescription>Add a new event or appointment.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label>{config.itemLabel}</Label>
              <Select value={form.propertyName} onValueChange={(v) => setForm({ ...form, propertyName: v })}>
                <SelectTrigger><SelectValue placeholder={config.itemPlaceholder} /></SelectTrigger>
                <SelectContent>
                  {config.mockItems.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Lead</Label>
              <Select value={form.leadName} onValueChange={(v) => setForm({ ...form, leadName: v, client: v })}>
                <SelectTrigger><SelectValue placeholder="Select Lead" /></SelectTrigger>
                <SelectContent>
                  {leadOptions.map((lead) => <SelectItem key={lead} value={lead}>{lead}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date <span className="text-destructive">*</span></Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Time <span className="text-destructive">*</span></Label>
                <Input placeholder="e.g. 10:00 AM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => {
                if (v === "__create_new__") {
                  setCreateTypeOpen(true);
                  return;
                }
                setForm({ ...form, type: v });
              }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allDefaultTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {getTypeLabel(t)}
                    </SelectItem>
                  ))}
                  {customEventTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                  <SelectItem value="__create_new__">
                    <span className="flex items-center gap-1.5 text-primary"><Plus className="h-3.5 w-3.5" />Create New Event Type</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>


            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea rows={2} placeholder="Event notes..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>{saving ? "Creating..." : getCreateButtonLabel(form.type)}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Event</DialogTitle>
            <DialogDescription>Choose a new date and time for "{selectedEvent?.title}".</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>New Date <span className="text-destructive">*</span></Label>
              <Input type="date" value={rescheduleForm.date} onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>New Time <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. 2:00 PM" value={rescheduleForm.time} onChange={(e) => setRescheduleForm({ ...rescheduleForm, time: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRescheduleOpen(false)}>Cancel</Button>
            <Button onClick={handleReschedule} disabled={saving}>{saving ? "Saving..." : "Reschedule"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
            <DialogDescription>Event details and status management.</DialogDescription>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium text-foreground">{formatDateLabel(selectedEvent.date)}</span></div>
                <div><span className="text-muted-foreground">Time:</span> <span className="font-medium text-foreground">{selectedEvent.time}</span></div>
                <div><span className="text-muted-foreground">Type:</span> <Badge variant="outline" className={getTypeColor(selectedEvent.type)}>{getTypeLabel(selectedEvent.type)}</Badge></div>
                <div><span className="text-muted-foreground">Location:</span> <span className="font-medium text-foreground">{selectedEvent.location}</span></div>
                <div><span className="text-muted-foreground">Client:</span> <span className="font-medium text-foreground">{selectedEvent.client}</span></div>
                {selectedEvent.phone && <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium text-foreground">{selectedEvent.phone}</span></div>}
              </div>

              {(selectedEvent.leadName || selectedEvent.propertyName) && (
                <div className="border-t pt-3 space-y-2">
                  {selectedEvent.leadName && (
                    <button className="text-sm text-primary hover:underline block" onClick={() => { setDetailOpen(false); handleLeadClick(selectedEvent.leadName!); }}>
                      👤 Lead: {selectedEvent.leadName}
                    </button>
                  )}
                  {selectedEvent.propertyName && (
                    <button className="text-sm text-primary hover:underline block" onClick={() => { setDetailOpen(false); handleProductClick(selectedEvent.propertyName!); }}>
                      {config.itemIcon} {config.itemLabel}: {selectedEvent.propertyName}
                    </button>
                  )}
                </div>
              )}

              {selectedEvent.zoomLink && (
                <div className="border-t pt-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Link2 className="h-4 w-4 text-primary" />
                    <a href={selectedEvent.zoomLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Join Zoom Meeting
                    </a>
                  </div>
                </div>
              )}

              {selectedEvent.description && (
                <div className="border-t pt-3">
                  <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
                </div>
              )}

              <div className="border-t pt-3 space-y-2">
                <Label>Update Status</Label>
                <Select value={selectedEvent.status} onValueChange={(v) => { handleStatusChange(selectedEvent.id, v as EventStatus); setSelectedEvent({ ...selectedEvent, status: v as EventStatus }); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="rescheduled">Rescheduled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => { setDetailOpen(false); openReschedule(selectedEvent); }}>
                  <RefreshCw className="h-4 w-4 mr-2" />Reschedule
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Event Type Dialog */}
      <Dialog open={createTypeOpen} onOpenChange={setCreateTypeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Event Type</DialogTitle>
            <DialogDescription>Add a custom event type.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Type Name <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Workshop" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} />
            </div>



            {customEventTypes.length > 0 && (
              <div className="space-y-2 border-t pt-3">
                <Label className="text-xs text-muted-foreground">Custom Event Types</Label>
                {customEventTypes.map((t) => (
                  <div key={t.value} className="flex items-center justify-between py-1">
                    <Badge variant="outline" className={t.color}>{t.label}</Badge>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteEventType(t.value)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateTypeOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateEventType}>Create Type</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Link Dialog */}
      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Your Booking Link</DialogTitle>
            <DialogDescription>Share this link with clients so they can book appointments directly.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <Link2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <code className="text-sm flex-1 truncate">{bookingLink}</code>
              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(`http://${bookingLink}`); toast({ title: "Copied!" }); }}>
                <Copy className="h-4 w-4 mr-1" />Copy
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">You can change your booking username in Settings → Booking Link Settings.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
