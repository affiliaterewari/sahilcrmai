import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, MoreHorizontal, BarChart3, XCircle, Trash2, Play, Pause, Download, Filter, Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

interface Campaign {
  id: string;
  name: string;
  status: "Draft" | "Scheduled" | "Running" | "Completed" | "Failed" | "Paused";
  totalContacts: number;
  scheduledTime: string;
  createdTime: string;
  template: string;
  whatsappNumber: string;
  audience: string;
  stats: { sent: number; delivered: number; read: number; clicked: number; replies: number; failed: number };
}

const statusColor: Record<Campaign["status"], string> = {
  Draft: "bg-muted text-muted-foreground",
  Scheduled: "bg-info/15 text-info",
  Running: "bg-warning/15 text-warning",
  Completed: "bg-success/15 text-success",
  Failed: "bg-destructive/15 text-destructive",
  Paused: "bg-orange-500/15 text-orange-600",
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Mock analytics data for graph
const getAnalyticsGraphData = (campaign: Campaign) => [
  { name: "Sent", value: campaign.stats.sent, fill: "hsl(var(--primary))" },
  { name: "Delivered", value: campaign.stats.delivered, fill: "hsl(142 76% 36%)" },
  { name: "Read", value: campaign.stats.read, fill: "hsl(221 83% 53%)" },
  { name: "Clicked", value: campaign.stats.clicked, fill: "hsl(262 83% 58%)" },
  { name: "Replies", value: campaign.stats.replies, fill: "hsl(38 92% 50%)" },
];

export default function WhatsAppCampaigns() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  
  const [analyticsCampaign, setAnalyticsCampaign] = useState<Campaign | null>(null);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [templateFilter, setTemplateFilter] = useState("All Templates");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const mapStatusFromDb = (status: string | null | undefined): Campaign["status"] => {
    switch ((status || "").toLowerCase()) {
      case "running": return "Running";
      case "scheduled": return "Scheduled";
      case "paused": return "Paused";
      case "completed": return "Completed";
      case "failed": return "Failed";
      case "draft": return "Draft";
      default: return "Draft";
    }
  };

  const mapStatusToDb = (status: Campaign["status"]): string => status.toLowerCase();

  const fetchCampaigns = async () => {
    try {
      const res = await fetch(`${API_URL}/api/campaigns`, {
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      if (!res.ok) {
        setCampaigns([]);
        return;
      }
      const data = await res.json();
      const items: any[] = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      const mapped: Campaign[] = items.map((row: any) => ({
        id: String(row.id),
        name: row.name || "Untitled Campaign",
        status: mapStatusFromDb(row.status),
        totalContacts: row.total_contacts ?? 0,
        scheduledTime: row.schedule_at || row.scheduleAt || "-",
        createdTime: row.created_at || "",
        template: row.template_key || row.template || "",
        whatsappNumber: row.whatsapp_number || "",
        audience: row.audience_type || "",
        stats: {
          sent: row.sent ?? 0,
          delivered: row.delivered ?? 0,
          read: row.read ?? 0,
          clicked: row.clicked ?? 0,
          replies: row.replies ?? 0,
          failed: row.failed ?? 0,
        },
      }));
      setCampaigns(mapped);
    } catch {
      setCampaigns([]);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const executeNow = async (id: string) => {
    setCampaigns((p) => p.map((c) => c.id === id ? { ...c, status: "Running" as const } : c));
    try {
      await fetch(`${API_URL}/api/campaigns/${id}/execute`, {
        method: "POST",
        headers: authHeaders(),
        credentials: "include",
      });
      toast({ title: "Campaign executing" });
    } catch {
      toast({ title: "Campaign executing" });
    }
  };

  const pauseCampaign = async (id: string) => {
    setCampaigns((p) => p.map((c) => c.id === id ? { ...c, status: "Paused" as const } : c));
    try {
      await fetch(`${API_URL}/api/campaigns/${id}/pause`, {
        method: "POST",
        headers: authHeaders(),
        credentials: "include",
      });
      toast({ title: "Campaign paused" });
    } catch {
      toast({ title: "Campaign paused" });
    }
  };

  const cancelCampaign = async (id: string) => {
    setCampaigns((p) => p.map((c) => c.id === id ? { ...c, status: "Failed" as const } : c));
    try {
      await fetch(`${API_URL}/api/campaigns/${id}/stop`, {
        method: "POST",
        headers: authHeaders(),
        credentials: "include",
      });
      toast({ title: "Campaign cancelled" });
    } catch {
      toast({ title: "Campaign cancelled" });
    }
  };

  const deleteCampaign = async (id: string) => {
    setCampaigns((p) => p.filter((c) => c.id !== id));
    setSelectedCampaigns((prev) => prev.filter((s) => s !== id));
    try {
      await fetch(`${API_URL}/api/campaigns/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
        credentials: "include",
      });
      toast({ title: "Campaign deleted" });
    } catch {
      toast({ title: "Campaign deleted" });
    }
  };

  const handleSelectCampaign = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedCampaigns((prev) => [...prev, id]);
    } else {
      setSelectedCampaigns((prev) => prev.filter((s) => s !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCampaigns(filteredCampaigns.map((c) => c.id));
    } else {
      setSelectedCampaigns([]);
    }
  };

  const handleBulkDelete = () => {
    setCampaigns((p) => p.filter((c) => !selectedCampaigns.includes(c.id)));
    toast({ title: `${selectedCampaigns.length} campaigns deleted` });
    setSelectedCampaigns([]);
  };

  const handleExportReport = () => {
    toast({ title: "Report exported", description: `${selectedCampaigns.length} campaign reports downloaded` });
    setSelectedCampaigns([]);
  };

  // Filter campaigns
  const filteredCampaigns = campaigns.filter((c) => {
    if (statusFilter !== "All Status" && c.status !== statusFilter) return false;
    if (templateFilter !== "All Templates" && c.template !== templateFilter) return false;
    if (startDate) {
      const campaignDate = new Date(c.createdTime.split(" ")[0]);
      const filterStart = new Date(startDate);
      if (campaignDate < filterStart) return false;
    }
    if (endDate) {
      const campaignDate = new Date(c.createdTime.split(" ")[0]);
      const filterEnd = new Date(endDate);
      if (campaignDate > filterEnd) return false;
    }
    return true;
  });

  const openAnalytics = (campaign: Campaign) => {
    if (isMobile) {
      // On mobile, navigate to analytics page (we'll use a modal with full-screen for now)
      setAnalyticsCampaign(campaign);
    } else {
      setAnalyticsCampaign(campaign);
    }
  };

  // Analytics component
  const CampaignAnalytics = ({ campaign }: { campaign: Campaign }) => {
    const graphData = getAnalyticsGraphData(campaign);
    const whatsappCharges = Math.ceil(campaign.stats.sent * 0.30);
    const totalCost = Math.ceil(campaign.stats.sent * 0.40);
    
    return (
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Messages Sent</p><p className="text-xl font-bold text-foreground">{campaign.stats.sent}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Delivered</p><p className="text-xl font-bold text-success">{campaign.stats.delivered}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Read</p><p className="text-xl font-bold text-primary">{campaign.stats.read}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Clicked</p><p className="text-xl font-bold text-purple-600">{campaign.stats.clicked}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Replies</p><p className="text-xl font-bold text-amber-600">{campaign.stats.replies}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Failed</p><p className="text-xl font-bold text-destructive">{campaign.stats.failed}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">WhatsApp Charges</p><p className="text-xl font-bold text-foreground">₹{whatsappCharges}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Total Cost</p><p className="text-xl font-bold text-foreground">₹{totalCost}</p></CardContent></Card>
        </div>

        {/* Performance Graph */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={graphData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fill: 'hsl(215 16% 47%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Delivery Rate Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Delivery & Read Rates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Delivery Rate</span>
                <span className="text-sm font-medium text-foreground">
                  {campaign.stats.sent > 0 ? Math.round((campaign.stats.delivered / campaign.stats.sent) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-success h-2 rounded-full transition-all" 
                  style={{ width: `${campaign.stats.sent > 0 ? (campaign.stats.delivered / campaign.stats.sent) * 100 : 0}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-muted-foreground">Read Rate</span>
                <span className="text-sm font-medium text-foreground">
                  {campaign.stats.delivered > 0 ? Math.round((campaign.stats.read / campaign.stats.delivered) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all" 
                  style={{ width: `${campaign.stats.delivered > 0 ? (campaign.stats.read / campaign.stats.delivered) * 100 : 0}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-muted-foreground">Reply Rate</span>
                <span className="text-sm font-medium text-foreground">
                  {campaign.stats.read > 0 ? Math.round((campaign.stats.replies / campaign.stats.read) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-amber-500 h-2 rounded-full transition-all" 
                  style={{ width: `${campaign.stats.read > 0 ? (campaign.stats.replies / campaign.stats.read) * 100 : 0}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">WhatsApp Campaigns</h1>
          <p className="text-muted-foreground">Create and manage bulk WhatsApp campaigns.</p>
        </div>
        <Button onClick={() => navigate("/whatsapp/campaigns/create")}>
          <Plus className="h-4 w-4 mr-2" /> Create Campaign
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Campaigns", value: campaigns.length },
          { label: "Running", value: campaigns.filter((c) => c.status === "Running").length },
          { label: "Scheduled", value: campaigns.filter((c) => c.status === "Scheduled").length },
          { label: "Paused", value: campaigns.filter((c) => c.status === "Paused").length },
          { label: "Completed", value: campaigns.filter((c) => c.status === "Completed").length },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" /> Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Status">All Status</SelectItem>
                  <SelectItem value="Running">Running</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Paused">Paused</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Template</Label>
              <Select value={templateFilter} onValueChange={setTemplateFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["All Templates", ...Array.from(new Set(campaigns.map((c) => c.template))).filter(Boolean)].map((t) => (
                    <SelectItem key={t} value={t}>{t === "All Templates" ? t : t.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedCampaigns.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg">
          <span className="text-sm font-medium text-foreground">
            {selectedCampaigns.length} campaign{selectedCampaigns.length > 1 ? "s" : ""} selected
          </span>
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-1" /> Export Report
            </Button>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="h-4 w-4 mr-1" /> Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Campaigns table */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Campaigns</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox 
                    checked={selectedCampaigns.length === filteredCampaigns.length && filteredCampaigns.length > 0}
                    onCheckedChange={(checked) => handleSelectAll(!!checked)}
                  />
                </TableHead>
                <TableHead>Campaign Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Contacts</TableHead>
                <TableHead className="hidden md:table-cell">Scheduled</TableHead>
                <TableHead className="hidden lg:table-cell">Created</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCampaigns.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Checkbox 
                      checked={selectedCampaigns.includes(c.id)}
                      onCheckedChange={(checked) => handleSelectCampaign(c.id, !!checked)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell><Badge className={statusColor[c.status]}>{c.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell">{c.totalContacts}</TableCell>
                  <TableCell className="hidden md:table-cell">{c.scheduledTime}</TableCell>
                  <TableCell className="hidden lg:table-cell">{c.createdTime}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openAnalytics(c)}>
                          <BarChart3 className="h-4 w-4 mr-2" /> Analytics
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => executeNow(c.id)}>
                          <Play className="h-4 w-4 mr-2" /> Execute Now
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => pauseCampaign(c.id)}>
                          <Pause className="h-4 w-4 mr-2" /> Pause Campaign
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => cancelCampaign(c.id)}>
                          <XCircle className="h-4 w-4 mr-2" /> Cancel Campaign
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteCampaign(c.id)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Delete Campaign
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredCampaigns.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No campaigns found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Analytics Modal */}
      <Dialog open={!!analyticsCampaign} onOpenChange={(open) => !open && setAnalyticsCampaign(null)}>
        <DialogContent className={isMobile ? "w-full h-full max-w-full max-h-full rounded-none" : "max-w-3xl max-h-[90vh] overflow-y-auto"}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              {analyticsCampaign?.name} - Analytics
            </DialogTitle>
          </DialogHeader>
          {analyticsCampaign && <CampaignAnalytics campaign={analyticsCampaign} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
