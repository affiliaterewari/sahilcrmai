import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ShoppingBag, Power, Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

import BusinessInfoCard from "@/components/ai-settings/BusinessInfoCard";
import WorkingHoursCard from "@/components/ai-settings/WorkingHoursCard";
import AIBehaviorCard from "@/components/ai-settings/AIBehaviorCard";
import LeadQualificationCard from "@/components/ai-settings/LeadQualificationCard";
import SiteVisitCard from "@/components/ai-settings/SiteVisitCard";
import ConversationGoalsCard from "@/components/ai-settings/ConversationGoalsCard";
import AIRestrictionsCard from "@/components/ai-settings/AIRestrictionsCard";
import KnowledgeBaseCard from "@/components/ai-settings/KnowledgeBaseCard";
import LeadDataCollectionCard from "@/components/ai-settings/LeadDataCollectionCard";


export default function AISettings() {
  const { user } = useAuth();
  const [agentEnabled, setAgentEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // Business Information
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [cities, setCities] = useState<string[]>([]);

  // AI Agent Config
  const [agentPurpose, setAgentPurpose] = useState("");
  const [tone, setTone] = useState("");
  const [responseLength, setResponseLength] = useState("");
  const [language, setLanguage] = useState("");

  // Working Hours
  const [workingDays, setWorkingDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("19:00");

  // Product / Service Info
  const [mainProduct, setMainProduct] = useState("");
  const [pricingInfo, setPricingInfo] = useState("");

  // Lead Qualification
  const [questions, setQuestions] = useState([
    { id: 1, value: "" }, { id: 2, value: "" }, { id: 3, value: "" },
  ]);
  const [budgetRange, setBudgetRange] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [buyingTimeline, setBuyingTimeline] = useState("");
  const [loanRequired, setLoanRequired] = useState("");

  // Site Visit
  const [timeSlots, setTimeSlots] = useState<string[]>(["10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM"]);

  // Goals & Restrictions
  const [goals, setGoals] = useState<string[]>(["Qualify Leads", "Collect Contact Details"]);
  const [restrictions, setRestrictions] = useState("");
  const [collectionFields, setCollectionFields] = useState<string[]>(["Name", "Phone Number"]);

  // Knowledge Base
  const [knowledgeSources, setKnowledgeSources] = useState([
    { id: 1, title: "Property Listings FAQ", entries: 45, updated: "2 days ago" },
    { id: 2, title: "Pricing Guide", entries: 23, updated: "1 week ago" },
    { id: 3, title: "Company Policies", entries: 12, updated: "3 days ago" },
  ]);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/ai-settings`, {
          method: "GET",
          headers: authHeaders(),
        });

        const contentType = response.headers.get("content-type");
        const payload = contentType?.includes("application/json") ? await response.json() : {};

        if (!response.ok) {
          const message = payload?.message || `Failed to load AI settings (${response.status})`;
          toast({ title: "Error", description: message, variant: "destructive" });
          return;
        }

        if (!payload?.data) {
          return;
        }

        const data = payload.data;

        setAgentEnabled(true);
        setBusinessName(data.business_name || "");
        setBusinessType(data.business_type || "");
        setBusinessDescription(data.business_description || "");
        setBusinessAddress(data.business_address || "");
        setBusinessPhone(data.business_contact_phone || "");
        setCities(Array.isArray(data.cities_served) ? data.cities_served : []);

        setAgentPurpose(data.ai_agent_purpose || "");
        setTone(data.tone_of_conversation || "");
        setResponseLength(data.ai_response_length || "");
        setLanguage(""); // language is not currently persisted

        setWorkingDays(Array.isArray(data.working_days) && data.working_days.length ? data.working_days : workingDays);
        setStartTime(data.working_hours_start || startTime);
        setEndTime(data.working_hours_end || endTime);

        const loadedQuestions = Array.isArray(data.lead_questions) ? data.lead_questions : [];
        if (loadedQuestions.length) {
          setQuestions(loadedQuestions.map((value: string, index: number) => ({ id: index + 1, value })));
        }

        setTimeSlots(Array.isArray(data.site_visit_times) && data.site_visit_times.length ? data.site_visit_times : timeSlots);
        setGoals(Array.isArray(data.conversation_goals) && data.conversation_goals.length ? data.conversation_goals : goals);
        setRestrictions(data.ai_restrictions || "");
      } catch (err) {
        console.error(err);
        toast({ title: "Network Error", description: "Failed to load AI settings.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSave = async () => {
    if (!businessName.trim()) {
      toast({ title: "Validation Error", description: "Business Name is required.", variant: "destructive" });
      return;
    }
    if (!businessType) {
      toast({ title: "Validation Error", description: "Please select a Business Type.", variant: "destructive" });
      return;
    }
    if (!agentPurpose) {
      toast({ title: "Validation Error", description: "Please select an AI Agent Purpose.", variant: "destructive" });
      return;
    }
    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/api/ai-settings/save`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          user_id: user?.id,
          business_name: businessName,
        business_type: businessType,
        business_description: businessDescription,
        business_address: businessAddress,
        business_contact_phone: businessPhone,
        cities_served: cities,
        ai_agent_purpose: agentPurpose,
        tone_of_conversation: tone,
        ai_response_length: responseLength,
        main_product_service: mainProduct,
        pricing_information: pricingInfo,
        working_days: workingDays,
        working_hours_start: startTime,
        working_hours_end: endTime,
        lead_questions: questions.map(q => q.value),
        site_visit_times: timeSlots,
        conversation_goals: goals,
        ai_restrictions: restrictions,
        knowledge_base_file_path: "path/to/file",
        }),
      });

      const contentType = response.headers.get("content-type");
      let data: { message?: string } = {};
      if (contentType?.includes("application/json")) {
        data = await response.json();
      } else {
        data = { message: response.ok ? "Saved" : `Request failed (${response.status})` };
      }

      toast({
        title: response.ok ? "Success" : "Error",
        description: data.message,
        variant: response.ok ? "default" : "destructive",
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Network Error", description: "Failed to save AI settings.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };
 

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Agent Settings</h1>
          <p className="text-muted-foreground">Configure your AI agent by describing your business — no prompts needed.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card">
            <Power className={`h-4 w-4 ${agentEnabled ? "text-success" : "text-muted-foreground"}`} />
            <span className="text-sm font-medium text-foreground">{agentEnabled ? "Agent Active" : "Agent Off"}</span>
            <Switch checked={agentEnabled} onCheckedChange={setAgentEnabled} />
          </div>
        </div>
      </div>

      {!agentEnabled && (
        <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 text-sm text-warning">
          AI Agent is currently <strong>OFF</strong>. It will not reply to any incoming messages until re-enabled.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BusinessInfoCard
          businessName={businessName} setBusinessName={setBusinessName}
          businessType={businessType} setBusinessType={setBusinessType}
          businessDescription={businessDescription} setBusinessDescription={setBusinessDescription}
          businessAddress={businessAddress} setBusinessAddress={setBusinessAddress}
          businessPhone={businessPhone} setBusinessPhone={setBusinessPhone}
          cities={cities} setCities={setCities}
        />

        <AIBehaviorCard
          agentPurpose={agentPurpose} setAgentPurpose={setAgentPurpose}
          tone={tone} setTone={setTone}
          responseLength={responseLength} setResponseLength={setResponseLength}
          language={language} setLanguage={setLanguage}
        />

        {/* Product / Service Information */}
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" />
              Product / Service Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Main Product or Service</Label>
              <Textarea rows={3} placeholder="We sell luxury apartments, villas, and commercial spaces." value={mainProduct} onChange={(e) => setMainProduct(e.target.value)} maxLength={1000} />
            </div>
            <div className="space-y-2">
              <Label>Pricing Information</Label>
              <Textarea rows={3} placeholder="Properties start from ₹75L and go up to ₹3Cr." value={pricingInfo} onChange={(e) => setPricingInfo(e.target.value)} maxLength={1000} />
            </div>
          </CardContent>
        </Card>

        <WorkingHoursCard
          workingDays={workingDays} setWorkingDays={setWorkingDays}
          startTime={startTime} setStartTime={setStartTime}
          endTime={endTime} setEndTime={setEndTime}
        />

        <LeadQualificationCard
          questions={questions} setQuestions={setQuestions}
          budgetRange={budgetRange} setBudgetRange={setBudgetRange}
          propertyType={propertyType} setPropertyType={setPropertyType}
          businessType={businessType || user?.businessType || ""}
          buyingTimeline={buyingTimeline} setBuyingTimeline={setBuyingTimeline}
          loanRequired={loanRequired} setLoanRequired={setLoanRequired}
        />

        <SiteVisitCard timeSlots={timeSlots} setTimeSlots={setTimeSlots} />

        <ConversationGoalsCard goals={goals} setGoals={setGoals} businessType={businessType || user?.businessType || ""} />

        <LeadDataCollectionCard collectionFields={collectionFields} setCollectionFields={setCollectionFields} businessType={businessType || user?.businessType || ""} />

        <AIRestrictionsCard restrictions={restrictions} setRestrictions={setRestrictions} />

        <KnowledgeBaseCard knowledgeSources={knowledgeSources} setKnowledgeSources={setKnowledgeSources} />
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="min-w-[180px]">
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Configuration"}
        </Button>
      </div>
    </div>
  );
}
