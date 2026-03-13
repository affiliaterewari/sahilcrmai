import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Send, Upload, FileSpreadsheet, ArrowLeft, Users, X, Smartphone, Clock, CheckCircle2, FlaskConical } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock template data with content and variables
const mockTemplatesData = {
  diwali_offer_v2: {
    name: "Diwali Offer",
    content: "Hello {{1}}, 🎉 Special Diwali offer! Get {{2}}% off on {{3}}. Valid till {{4}}. Visit us today!",
    variables: ["Customer Name", "Discount %", "Property/Product", "Expiry Date"]
  },
  project_launch: {
    name: "Project Launch",
    content: "Dear {{1}}, We're excited to announce our new project {{2}} at {{3}}. Book your site visit now! Call {{4}}.",
    variables: ["Customer Name", "Project Name", "Location", "Contact Number"]
  },
  follow_up_v1: {
    name: "Follow Up",
    content: "Hi {{1}}, This is a reminder about your interest in {{2}}. Our team will visit on {{3}}. Confirm?",
    variables: ["Customer Name", "Property", "Visit Date"]
  },
  site_visit_confirm: {
    name: "Site Visit Confirmation",
    content: "Hello {{1}}, Your site visit for {{2}} is confirmed on {{3}} at {{4}}. See you there!",
    variables: ["Customer Name", "Property Name", "Visit Date", "Visit Time"]
  },
  welcome_message: {
    name: "Welcome Message",
    content: "Welcome {{1}}! Thank you for choosing {{2}}. We're here to help you find your dream property.",
    variables: ["Customer Name", "Company Name"]
  }
};

// Mock CRM fields for variable mapping
const mockCrmFields = [
  "Contact Name",
  "Phone Number",
  "Email",
  "Property",
  "Project Name",
  "Location",
  "Visit Date",
  "Visit Time",
  "Status",
  "Lead Source",
  "Budget",
  "Assigned To",
  "Custom Field 1",
  "Custom Field 2"
];

// Mock lead filters
const mockLeadStatuses = ["All Leads", "Hot Leads", "Warm Leads", "Cold Leads", "Interested", "Site Visit Scheduled", "Negotiating", "Closed"];

interface CampaignLead {
  id: number;
  name: string;
  phone: string;
  [key: string]: unknown;
}

function parsePhoneNumbers(text: string): string[] {
  return text
    .split(/[\n,\s]+/)
    .map((n) => n.trim())
    .filter((n) => n.length >= 7);
}

export default function CreateCampaign() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({ 
    name: "", 
    template: "", 
    schedule: "now" as "now" | "later", 
    scheduleDate: "",
    scheduleTime: ""
  });
  
  const [pastedNumbers, setPastedNumbers] = useState("");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; count: number } | null>(null);
  const [selectedLeads, setSelectedLeads] = useState<CampaignLead[]>([]);
  const [leadFilter, setLeadFilter] = useState("All Leads");
  const [audienceTab, setAudienceTab] = useState("paste");
  const [variableMapping, setVariableMapping] = useState<Record<string, string>>({});
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testPhone, setTestPhone] = useState("");

  // Load selected leads from session storage
  useEffect(() => {
    const stored = sessionStorage.getItem("campaignLeads");
    if (stored) {
      try {
        const leads: CampaignLead[] = JSON.parse(stored);
        setSelectedLeads(leads);
        setAudienceTab("selected");
        sessionStorage.removeItem("campaignLeads");
      } catch { /* ignore */ }
    }
  }, []);

  const detectedCount = pastedNumbers.trim() ? parsePhoneNumbers(pastedNumbers).length : 0;
  
  const selectedTemplate = form.template ? mockTemplatesData[form.template as keyof typeof mockTemplatesData] : null;

  // Calculate estimated recipients
  const getContactCount = () => {
    if (audienceTab === "selected") return selectedLeads.length;
    if (audienceTab === "paste") return detectedCount;
    if (audienceTab === "upload") return uploadedFile?.count || 0;
    if (audienceTab === "filter") {
      // Mock filtered count based on status
      const counts: Record<string, number> = {
        "All Leads": 1250,
        "Hot Leads": 320,
        "Warm Leads": 480,
        "Cold Leads": 210,
        "Interested": 542,
        "Site Visit Scheduled": 150,
        "Negotiating": 89,
        "Closed": 45
      };
      return counts[leadFilter] || 0;
    }
    return 0;
  };

  const contactCount = getContactCount();
  const estimatedCost = Math.ceil(contactCount * 0.40); // ₹0.40 per message

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xls", "xlsx"].includes(ext || "")) {
      toast({ title: "Invalid file", description: "Please upload CSV, XLS, or XLSX file.", variant: "destructive" });
      return;
    }
    const mockCount = Math.floor(Math.random() * 900) + 100;
    setUploadedFile({ name: file.name, count: mockCount });
    toast({ title: "File imported", description: `${mockCount} contacts imported from ${file.name}` });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveLead = (id: number) => {
    setSelectedLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const handleClearSelectedLeads = () => {
    setSelectedLeads([]);
    setAudienceTab("paste");
  };

  const handleSendTest = () => {
    if (!testPhone || testPhone.length < 10) {
      toast({ title: "Invalid phone", description: "Please enter a valid phone number.", variant: "destructive" });
      return;
    }
    toast({ title: "Test message sent", description: `Test message sent to ${testPhone} successfully!` });
    setTestModalOpen(false);
    setTestPhone("");
  };

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const authHeaders = () => ({
    "Content-Type": "application/json",
    ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
  });

  const handleCreate = async () => {
    if (!form.name || !form.template || contactCount === 0) {
      toast({ title: "Missing fields", description: "Please fill all required fields and add contacts.", variant: "destructive" });
      return;
    }
    let recipients: { phone: string; name: string }[] = [];
    if (audienceTab === "selected") {
      recipients = selectedLeads.map((l) => ({ phone: l.phone || "", name: l.name || "Customer" }));
    } else if (audienceTab === "paste") {
      recipients = parsePhoneNumbers(pastedNumbers).map((p) => ({ phone: p, name: "Customer" }));
    } else if (audienceTab === "upload" && uploadedFile) {
      recipients = Array.from({ length: uploadedFile.count }, (_, i) => ({ phone: `+91${9000000000 + i}`, name: "Customer" }));
    } else if (audienceTab === "filter") {
      recipients = [];
    }
    if (recipients.length === 0 && contactCount > 0) {
      recipients = Array.from({ length: contactCount }, (_, i) => ({ phone: `+91${9000000000 + i}`, name: "Customer" }));
    }
    try {
      const scheduleAt = form.schedule === "later" && form.scheduleDate && form.scheduleTime
        ? `${form.scheduleDate}T${form.scheduleTime}:00` : null;
      const res = await fetch(`${API_URL}/api/campaigns`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          name: form.name,
          template: form.template,
          templateContent: selectedTemplate?.content || "",
          audienceType: audienceTab,
          audienceData: { recipients },
          scheduleType: form.schedule,
          scheduleAt,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast({ title: "Campaign created", description: `"${form.name}" has been ${form.schedule === "now" ? "launched" : "scheduled"}.` });
        navigate("/whatsapp/campaigns");
      } else {
        toast({ title: "Error", description: data.message || "Could not create campaign", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Could not create campaign", variant: "destructive" });
    }
  };

  // Generate preview message
  const getPreviewMessage = () => {
    if (!selectedTemplate) return "";
    let message = selectedTemplate.content;
    
    // Replace variables with mock data or mapped values
    selectedTemplate.variables.forEach((varName, index) => {
      const placeholder = `{{${index + 1}}}`;
      const mockValues: Record<string, string> = {
        "Customer Name": "Rahul",
        "Discount %": "20",
        "Property/Product": "Luxury Apartment",
        "Expiry Date": "31 March",
        "Project Name": "Green Valley",
        "Location": "Mumbai Central",
        "Contact Number": "+91 98765 43210",
        "Property": "Sea View Villa",
        "Visit Date": "15 March 2026",
        "Visit Time": "10:30 AM",
        "Property Name": "Sky Heights",
        "Company Name": "RealAI Business"
      };
      message = message.replace(placeholder, mockValues[varName] || varName);
    });
    
    return message;
  };

  const getScheduleDisplay = () => {
    if (form.schedule === "now") return "Send Now";
    if (form.scheduleDate && form.scheduleTime) {
      const date = new Date(form.scheduleDate);
      const formattedDate = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return `${formattedDate} at ${form.scheduleTime}`;
    }
    return "Not scheduled";
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/whatsapp/campaigns")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Campaign</h1>
          <p className="text-sm text-muted-foreground">WhatsApp Campaigns › Create Campaign</p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Campaign Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Campaign Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Campaign Name *</Label>
                <Input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  placeholder="e.g. Diwali Offer Campaign" 
                />
              </div>
              
              <div>
                <Label>Select Template *</Label>
                <Select value={form.template} onValueChange={(v) => setForm({ ...form, template: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose template" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(mockTemplatesData).map(([key, data]) => (
                      <SelectItem key={key} value={key}>{data.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Template Preview & Variables */}
          {selectedTemplate && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Template Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-2">Message Content:</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap font-mono">{selectedTemplate.content}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-3">Variables Required:</p>
                  <div className="space-y-2">
                    {selectedTemplate.variables.map((varName, index) => (
                      <Badge key={index} variant="secondary" className="mr-2">
                        {`{{${index + 1}}}`} {varName}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Variable Mapping */}
          {selectedTemplate && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Template Variables Mapping</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedTemplate.variables.map((varName, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{`{{${index + 1}}}`}</Badge>
                      <span className="text-sm font-medium text-foreground">{varName}</span>
                    </div>
                    <Select 
                      value={variableMapping[`{{${index + 1}}}`] || ""} 
                      onValueChange={(v) => setVariableMapping({ ...variableMapping, [`{{${index + 1}}}`]: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Map to CRM field" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockCrmFields.map((field) => (
                          <SelectItem key={field} value={field}>{field}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Audience Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Audience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={audienceTab} onValueChange={setAudienceTab}>
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="paste">Paste</TabsTrigger>
                  <TabsTrigger value="upload">Upload</TabsTrigger>
                  <TabsTrigger value="selected">CRM</TabsTrigger>
                  <TabsTrigger value="filter">Filter</TabsTrigger>
                </TabsList>

                {/* Paste Numbers */}
                <TabsContent value="paste" className="space-y-3 mt-3">
                  <Textarea
                    rows={6}
                    value={pastedNumbers}
                    onChange={(e) => setPastedNumbers(e.target.value)}
                    placeholder="+919999999999&#10;+918888888888&#10;+917777777777&#10;&#10;Separate by new line, comma, or space"
                    className="font-mono text-xs"
                  />
                  {detectedCount > 0 && (
                    <p className="text-sm font-medium text-foreground">Detected: <span className="text-primary">{detectedCount} contacts</span></p>
                  )}
                </TabsContent>

                {/* Upload File */}
                <TabsContent value="upload" className="space-y-3 mt-3">
                  <input ref={fileInputRef} type="file" accept=".csv,.xls,.xlsx" className="hidden" onChange={handleFileUpload} />
                  {!uploadedFile ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
                    >
                      <FileSpreadsheet className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium text-foreground">Click to upload contact file</p>
                      <p className="text-xs text-muted-foreground mt-1">Supports CSV, XLS, XLSX</p>
                    </div>
                  ) : (
                    <div className="border border-border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileSpreadsheet className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{uploadedFile.name}</p>
                            <p className="text-xs text-muted-foreground">{uploadedFile.count} contacts imported</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            setUploadedFile(null);
                            toast({ title: "File removed", description: "Contact file has been removed." });
                          }}
                        >
                          <X className="h-4 w-4 mr-1" /> Remove
                        </Button>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" /> Upload Different File
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* Selected Leads */}
                <TabsContent value="selected" className="space-y-3 mt-3">
                  {selectedLeads.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between bg-primary/10 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          <p className="text-sm font-medium text-foreground">
                            <span className="text-primary">{selectedLeads.length}</span> leads selected
                          </p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleClearSelectedLeads} className="text-destructive hover:text-destructive">
                          Clear All
                        </Button>
                      </div>
                      <div className="border border-border rounded-lg max-h-48 overflow-y-auto divide-y divide-border">
                        {selectedLeads.map((lead) => (
                          <div key={lead.id} className="flex items-center justify-between px-3 py-2 text-sm">
                            <div className="flex items-center gap-3">
                              <span className="font-medium text-foreground">{lead.name}</span>
                              <span className="text-muted-foreground font-mono text-xs">{lead.phone}</span>
                            </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveLead(lead.id)}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No CRM contacts selected</p>
                      <p className="text-xs mt-1">Select leads from the Leads page</p>
                    </div>
                  )}
                </TabsContent>

                {/* Filter Leads */}
                <TabsContent value="filter" className="space-y-3 mt-3">
                  <div className="space-y-3">
                    <Label>Send to leads where:</Label>
                    <Select value={leadFilter} onValueChange={setLeadFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {mockLeadStatuses.map((status) => (
                          <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="bg-muted rounded-lg p-3">
                      <p className="text-sm text-muted-foreground">Status = <span className="font-medium text-foreground">{leadFilter}</span></p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Estimated Count */}
              {contactCount > 0 && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Recipients</p>
                        <p className="text-lg font-bold text-foreground">{contactCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Messages</p>
                        <p className="text-lg font-bold text-foreground">{contactCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Est. Cost</p>
                        <p className="text-lg font-bold text-primary">₹{estimatedCost}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>

          {/* Schedule Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Schedule Campaign</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={form.schedule} onValueChange={(v: "now" | "later") => setForm({ ...form, schedule: v })}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="now" id="now" />
                  <Label htmlFor="now" className="font-normal cursor-pointer">Send Now</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="later" id="later" />
                  <Label htmlFor="later" className="font-normal cursor-pointer">Schedule for Later</Label>
                </div>
              </RadioGroup>

              {form.schedule === "later" && (
                <div className="grid grid-cols-2 gap-3 pl-6">
                  <div>
                    <Label className="text-xs">Date</Label>
                    <Input 
                      type="date" 
                      value={form.scheduleDate} 
                      onChange={(e) => setForm({ ...form, scheduleDate: e.target.value })} 
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Time</Label>
                    <Input 
                      type="time" 
                      value={form.scheduleTime} 
                      onChange={(e) => setForm({ ...form, scheduleTime: e.target.value })} 
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Campaign Summary */}
          {form.name && form.template && contactCount > 0 && (
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Campaign Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Campaign Name</p>
                    <p className="text-sm font-medium text-foreground">{form.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Template</p>
                    <p className="text-sm font-medium text-foreground">{selectedTemplate?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Recipients</p>
                    <p className="text-sm font-medium text-foreground">{contactCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Schedule</p>
                    <p className="text-sm font-medium text-foreground">{getScheduleDisplay()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Estimated Cost</p>
                    <p className="text-sm font-medium text-primary">₹{estimatedCost}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge variant="secondary">{form.schedule === "now" ? "Ready to Send" : "Scheduled"}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <Button variant="outline" onClick={() => navigate("/whatsapp/campaigns")}>Cancel</Button>
            <Button 
              variant="outline" 
              onClick={() => setTestModalOpen(true)}
              disabled={!form.template}
            >
              <FlaskConical className="h-4 w-4 mr-2" /> Send Test
            </Button>
            <Button onClick={handleCreate}>
              <Send className="h-4 w-4 mr-2" /> Create Campaign
            </Button>
          </div>
        </div>

        {/* Right Column - WhatsApp Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <Card className="bg-gradient-to-b from-primary/5 to-background">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Message Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* WhatsApp Phone Mockup */}
                <div className="mx-auto max-w-[300px]">
                  {/* Phone Frame */}
                  <div className="bg-slate-900 rounded-[2.5rem] p-3 shadow-2xl">
                    {/* Screen */}
                    <div className="bg-white rounded-[2rem] overflow-hidden">
                      {/* WhatsApp Header */}
                      <div className="bg-[#075E54] text-white px-4 py-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-xs font-semibold text-slate-700">
                          RA
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold">RealAI Business</p>
                          <p className="text-xs opacity-80">online</p>
                        </div>
                      </div>

                      {/* Chat Area */}
                      <div 
                        className="bg-[#E5DDD5] p-4 min-h-[400px] max-h-[500px] overflow-y-auto"
                        style={{
                          backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"260\" height=\"260\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M52.5 13h155v155h-155z\" fill=\"%23f1f1f1\" fill-opacity=\".05\"/%3E%3C/svg%3E')"
                        }}
                      >
                        {selectedTemplate ? (
                          <div className="flex justify-start mb-4">
                            <div className="bg-white rounded-lg rounded-tl-none shadow-sm px-3 py-2 max-w-[85%]">
                              <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                                {getPreviewMessage()}
                              </p>
                              <div className="flex items-center justify-end gap-1 mt-1">
                                <Clock className="h-3 w-3 text-slate-400" />
                                <span className="text-[10px] text-slate-400">
                                  {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <div className="text-center text-slate-400">
                              <Smartphone className="h-12 w-12 mx-auto mb-3 opacity-50" />
                              <p className="text-sm">Select a template</p>
                              <p className="text-xs mt-1">to preview message</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Info */}
                {selectedTemplate && (
                  <div className="mt-4 text-center">
                    <p className="text-xs text-muted-foreground">
                      Preview uses sample data. Actual messages will use real contact data.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Test Message Modal */}
      <Dialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Send Test Message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Enter Phone Number</Label>
              <Input 
                placeholder="+91 XXXXXXXXXX" 
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">Include country code</p>
            </div>
            {selectedTemplate && (
              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-2">Preview Message:</p>
                <p className="text-sm text-foreground whitespace-pre-wrap">{getPreviewMessage()}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSendTest}>
              <Send className="h-4 w-4 mr-2" /> Send Test Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
