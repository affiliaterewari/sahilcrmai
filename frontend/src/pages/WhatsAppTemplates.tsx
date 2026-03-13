import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus, MessageSquare, CheckCircle, Clock, XCircle, Image, Video, FileText, MapPin,
  MoreVertical, Eye, Edit, Send, Copy, Trash2, Search, RefreshCw, ChevronDown,
  Sparkles, Library, FileStack, MessageCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// ── Types ──
interface TemplateButton {
  type: "quick_reply" | "call" | "url";
  text: string;
  value: string;
}

interface Template {
  id: string;
  name: string;
  language: string;
  category: "Utility" | "Marketing" | "Authentication";
  type: "Text" | "Image" | "Video" | "Document" | "Location";
  status: "Approved" | "Pending" | "Rejected";
  createdDate: string;
  content: string;
  buttons: TemplateButton[];
}

interface LibraryTemplate {
  id: string;
  name: string;
  category: string;
  language: string;
  content: string;
  buttons: TemplateButton[];
}

// ── Constants ──
const statusStyle: Record<Template["status"], string> = {
  Approved: "bg-success/15 text-success",
  Pending: "bg-warning/15 text-warning",
  Rejected: "bg-destructive/15 text-destructive",
};
const statusIcon: Record<Template["status"], typeof CheckCircle> = {
  Approved: CheckCircle, Pending: Clock, Rejected: XCircle,
};
const typeIcons: Record<Template["type"], typeof MessageSquare> = {
  Text: MessageSquare, Image, Video, Document: FileText, Location: MapPin,
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const libraryTemplates: LibraryTemplate[] = [
  { id: "lib1", name: "Lead Follow Up", category: "Utility", language: "English", content: "Hello {{1}}, just following up regarding your inquiry. Let us know if you need more details. We're here to help!", buttons: [{ type: "quick_reply", text: "Yes, Call Me", value: "yes" }, { type: "quick_reply", text: "Not Now", value: "no" }] },
  { id: "lib2", name: "Appointment Reminder", category: "Utility", language: "English", content: "Hi {{1}}, this is a reminder for your appointment scheduled on {{2}} at {{3}}. See you soon!", buttons: [{ type: "quick_reply", text: "Confirm", value: "confirm" }, { type: "quick_reply", text: "Reschedule", value: "reschedule" }] },
  { id: "lib3", name: "Festival Promotion", category: "Marketing", language: "English", content: "🎉 Happy {{1}}! Enjoy exclusive {{2}}% off on all our products. Offer valid till {{3}}!", buttons: [{ type: "url", text: "Shop Now", value: "https://example.com" }] },
  { id: "lib4", name: "Payment Reminder", category: "Utility", language: "English", content: "Hi {{1}}, your payment of ₹{{2}} is due on {{3}}. Please complete the payment to avoid any inconvenience.", buttons: [{ type: "url", text: "Pay Now", value: "https://example.com/pay" }] },
  { id: "lib5", name: "Site Visit Confirmation", category: "Utility", language: "English", content: "Hi {{1}}, your site visit for {{2}} is confirmed on {{3}} at {{4}}. Our team will be ready to assist you!", buttons: [{ type: "call", text: "Call Us", value: "+919876543210" }] },
];

const languages = ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Bengali"];
const categories: Template["category"][] = ["Utility", "Marketing", "Authentication"];
const types: Template["type"][] = ["Text", "Image", "Video", "Document", "Location"];
const tones = ["Professional", "Friendly", "Promotional"];

const businessInfo = {
  name: "RealAI Properties Pvt. Ltd.",
  app: "Cloud API",
  phone: "+91 98765 43210",
  phoneId: "109876543210",
  wabaId: "102938475610",
  quality: "High",
};

// ── Component ──
export default function WhatsAppTemplates() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [languageFilter, setLanguageFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [viewTemplate, setViewTemplate] = useState<Template | null>(null);
  const [deleteTemplate, setDeleteTemplate] = useState<Template | null>(null);
  const [sendTestTemplate, setSendTestTemplate] = useState<Template | null>(null);
  const [testPhone, setTestPhone] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [aiForm, setAiForm] = useState({ purpose: "", category: "Utility", language: "English", tone: "Professional" });
  const [isSyncing, setIsSyncing] = useState(false);

  const TypeIcon = (t: Template["type"]) => typeIcons[t] || MessageSquare;

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchTemplates = async (opts?: { sync?: boolean }) => {
    try {
      const url = new URL(`${API_URL}/api/templates`, window.location.origin);
      if (opts?.sync) {
        url.searchParams.set("sync", "1");
      }
      const res = await fetch(url.toString().replace(window.location.origin, ""), {
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      if (!res.ok) {
        return;
      }
      const json = await res.json();
      const items = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const mapped: Template[] = items.map((t: any) => ({
        id: String(t.id),
        name: t.name || "",
        language: t.language || "English",
        category: (t.category as Template["category"]) || "Utility",
        type: (t.type as Template["type"]) || "Text",
        status: (t.status as Template["status"]) || "Approved",
        createdDate: (t.created_at || "").slice(0, 10) || "",
        content: t.content || "",
        buttons: Array.isArray(t.buttons) ? t.buttons : [],
      }));
      setTemplates(mapped);
    } catch {
      // swallow errors, UI will show empty state
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Filter logic
  const filteredTemplates = templates.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesLanguage = languageFilter === "all" || t.language === languageFilter;
    const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
    const matchesType = typeFilter === "all" || t.type === typeFilter;
    return matchesSearch && matchesStatus && matchesLanguage && matchesCategory && matchesType;
  });

  // Analytics
  const stats = {
    total: templates.length,
    approved: templates.filter((t) => t.status === "Approved").length,
    pending: templates.filter((t) => t.status === "Pending").length,
    rejected: templates.filter((t) => t.status === "Rejected").length,
  };

  // Actions
  const handleDuplicate = (template: Template) => {
    const newTemplate = {
      ...template,
      id: `${Date.now()}`,
      name: `${template.name}_copy`,
      createdDate: new Date().toISOString().split("T")[0],
    };
    setTemplates([...templates, newTemplate]);
    toast({ title: "Template duplicated", description: `Created copy: ${newTemplate.name}` });
  };

  const handleDelete = (template: Template) => {
    setTemplates(templates.filter((t) => t.id !== template.id));
    setDeleteTemplate(null);
    toast({ title: "Template deleted", description: `${template.name} has been removed.` });
  };

  const handleBulkDelete = () => {
    setTemplates(templates.filter((t) => !selectedTemplates.includes(t.id)));
    setSelectedTemplates([]);
    toast({ title: "Templates deleted", description: `${selectedTemplates.length} templates removed.` });
  };

  const handleSendTest = () => {
    if (!testPhone) {
      toast({ title: "Error", description: "Please enter a phone number", variant: "destructive" });
      return;
    }
    toast({ title: "Test sent!", description: `Template sent to ${testPhone}` });
    setSendTestTemplate(null);
    setTestPhone("");
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await fetchTemplates({ sync: true });
    toast({ title: "Templates synced", description: "All templates updated from WhatsApp Cloud API" });
    setIsSyncing(false);
  };

  const handleLibrarySelect = (libTemplate: LibraryTemplate) => {
    setShowLibrary(false);
    const templateData = {
      name: libTemplate.name.toLowerCase().replace(/\s+/g, "_"),
      category: libTemplate.category,
      language: libTemplate.language,
      type: "Text",
      content: libTemplate.content,
      buttons: libTemplate.buttons,
    };
    toast({ title: "Template loaded", description: "Redirecting to editor with pre-filled content" });
    navigate("/whatsapp/templates/create", { state: { templateData } });
  };

  const handleAIGenerate = () => {
    if (!aiForm.purpose) {
      toast({ title: "Error", description: "Please enter a template purpose", variant: "destructive" });
      return;
    }

    // Generate mock AI content based on tone
    let generatedContent = "";
    if (aiForm.tone === "Professional") {
      generatedContent = `Hello {{1}}, thank you for your interest. We would be happy to assist you with ${aiForm.purpose}. Please let us know how we can help.`;
    } else if (aiForm.tone === "Friendly") {
      generatedContent = `Hey {{1}}! 👋 Thanks for reaching out about ${aiForm.purpose}. We're super excited to help you out! Let's connect soon! 😊`;
    } else {
      generatedContent = `🎉 Special Offer! {{1}}, don't miss out on ${aiForm.purpose}! Limited time offer - Act now! 🔥`;
    }

    const templateData = {
      name: aiForm.purpose.toLowerCase().replace(/\s+/g, "_").substring(0, 30),
      category: aiForm.category,
      language: aiForm.language,
      type: "Text",
      content: generatedContent,
      buttons: [],
    };

    setShowAIGenerator(false);
    setAiForm({ purpose: "", category: "Utility", language: "English", tone: "Professional" });
    toast({ title: "Template generated", description: "AI-generated template loaded into editor" });
    navigate("/whatsapp/templates/create", { state: { templateData } });
  };

  const toggleSelectAll = () => {
    if (selectedTemplates.length === filteredTemplates.length) {
      setSelectedTemplates([]);
    } else {
      setSelectedTemplates(filteredTemplates.map((t) => t.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedTemplates((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">WhatsApp Templates</h1>
          <p className="text-muted-foreground">Manage your WhatsApp message templates.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={handleSync} disabled={isSyncing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Templates"}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" /> Create Template <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/whatsapp/templates/create")}>
                <FileStack className="h-4 w-4 mr-2" /> Create Blank Template
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowLibrary(true)}>
                <Library className="h-4 w-4 mr-2" /> Use Template Library
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowAIGenerator(true)}>
                <Sparkles className="h-4 w-4 mr-2" /> Generate with AI
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Template Limit Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Templates used</span>
            <span className="text-sm font-medium text-foreground">{stats.total} / 250</span>
          </div>
          <Progress value={(stats.total / 250) * 100} className="h-2" />
        </CardContent>
      </Card>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Total Templates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-success">{stats.approved}</div>
            <p className="text-xs text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-warning">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-destructive">{stats.rejected}</div>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Business Info */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Business WhatsApp Information</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: "Verified Business Name", value: businessInfo.name },
              { label: "Business App", value: businessInfo.app },
              { label: "Phone Number", value: businessInfo.phone },
              { label: "Phone Number ID", value: businessInfo.phoneId },
              { label: "WABA ID", value: businessInfo.wabaId },
              { label: "Quality Rating", value: businessInfo.quality },
            ].map((f) => (
              <div key={f.label}>
                <p className="text-xs text-muted-foreground">{f.label}</p>
                <p className="text-sm font-medium text-foreground">{f.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={languageFilter} onValueChange={setLanguageFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Languages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Languages</SelectItem>
                {languages.map((lang) => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {types.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedTemplates.length > 0 && (
        <Card className="bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <span className="text-sm font-medium text-foreground">
                {selectedTemplates.length} template{selectedTemplates.length !== 1 ? "s" : ""} selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => toast({ title: "Export", description: "Templates exported successfully" })}>
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={() => toast({ title: "Send Test", description: "Test messages queued" })}>
                  <Send className="h-4 w-4 mr-2" /> Send Test
                </Button>
                <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            WhatsApp Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedTemplates.length === filteredTemplates.length && filteredTemplates.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTemplates.map((t) => {
                const SIcon = statusIcon[t.status];
                const TIcon = TypeIcon(t.type);
                return (
                  <TableRow key={t.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTemplates.includes(t.id)}
                        onCheckedChange={() => toggleSelect(t.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell>{t.language}</TableCell>
                    <TableCell><Badge variant="secondary">{t.category}</Badge></TableCell>
                    <TableCell className="flex items-center gap-1"><TIcon className="h-3.5 w-3.5 text-muted-foreground" /> {t.type}</TableCell>
                    <TableCell><Badge className={`gap-1 ${statusStyle[t.status]}`}><SIcon className="h-3 w-3" /> {t.status}</Badge></TableCell>
                    <TableCell>{t.createdDate}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setViewTemplate(t)}>
                            <Eye className="h-4 w-4 mr-2" /> View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate("/whatsapp/templates/create", { state: { template: t } })}>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSendTestTemplate(t)}>
                            <Send className="h-4 w-4 mr-2" /> Send Test
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDuplicate(t)}>
                            <Copy className="h-4 w-4 mr-2" /> Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDeleteTemplate(t)} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Template Modal */}
      <Dialog open={!!viewTemplate} onOpenChange={() => setViewTemplate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
          </DialogHeader>
          {viewTemplate && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Template Name</p>
                <p className="font-medium">{viewTemplate.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Content</p>
                <div className="bg-muted p-3 rounded-lg text-sm whitespace-pre-wrap">
                  {viewTemplate.content}
                </div>
              </div>
              {viewTemplate.buttons.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Buttons</p>
                  <div className="space-y-2">
                    {viewTemplate.buttons.map((btn, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <Badge variant="outline">{btn.type}</Badge>
                        <span>{btn.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Test Modal */}
      <Dialog open={!!sendTestTemplate} onOpenChange={() => setSendTestTemplate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Test Message</DialogTitle>
            <DialogDescription>Send a test message to verify how it looks</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Phone Number</label>
              <Input
                placeholder="+91 98765 43210"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendTestTemplate(null)}>Cancel</Button>
            <Button onClick={handleSendTest}>Send Test</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTemplate} onOpenChange={() => setDeleteTemplate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTemplate?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTemplate && handleDelete(deleteTemplate)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Template Library Modal */}
      <Dialog open={showLibrary} onOpenChange={setShowLibrary}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Template Library</DialogTitle>
            <DialogDescription>Select a pre-built template to get started quickly</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 max-h-[60vh] overflow-y-auto">
            {libraryTemplates.map((lib) => (
              <Card key={lib.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => handleLibrarySelect(lib)}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-foreground">{lib.name}</h4>
                      <Badge variant="secondary" className="mt-1">{lib.category}</Badge>
                    </div>
                    <Button variant="ghost" size="sm">Use Template</Button>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{lib.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Generator Modal */}
      <Dialog open={showAIGenerator} onOpenChange={setShowAIGenerator}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate with AI
            </DialogTitle>
            <DialogDescription>Describe your template and let AI generate it for you</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Template Purpose *</Label>
              <Textarea
                placeholder="e.g., Follow up with leads who visited our property"
                value={aiForm.purpose}
                onChange={(e) => setAiForm({ ...aiForm, purpose: e.target.value })}
                className="mt-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={aiForm.category} onValueChange={(v) => setAiForm({ ...aiForm, category: v })}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Language</Label>
                <Select value={aiForm.language} onValueChange={(v) => setAiForm({ ...aiForm, language: v })}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Tone</Label>
              <Select value={aiForm.tone} onValueChange={(v) => setAiForm({ ...aiForm, tone: v })}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tones.map((tone) => (
                    <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAIGenerator(false)}>Cancel</Button>
            <Button onClick={handleAIGenerate}>
              <Sparkles className="h-4 w-4 mr-2" /> Generate Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
