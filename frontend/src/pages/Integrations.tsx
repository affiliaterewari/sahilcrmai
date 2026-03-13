import { useState, useEffect } from "react";
import { MessageSquare, Instagram, Facebook, Mail, Calendar, Video, CreditCard, Webhook, Globe } from "lucide-react";
import { IntegrationCard } from "@/components/integrations/IntegrationCard";
import { WhatsAppModal } from "@/components/integrations/WhatsAppModal";
import { InstagramModal } from "@/components/integrations/InstagramModal";
import { FacebookModal } from "@/components/integrations/FacebookModal";
import { EmailModal } from "@/components/integrations/EmailModal";
import { GoogleCalendarModal } from "@/components/integrations/GoogleCalendarModal";
import { ZoomModal } from "@/components/integrations/ZoomModal";
import { RazorpayModal } from "@/components/integrations/RazorpayModal";
import { WebhookModal } from "@/components/integrations/WebhookModal";
import { WebsiteChatWidgetModal } from "@/components/integrations/WebsiteChatWidgetModal";
import { toast } from "@/hooks/use-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type IntegrationKey = "whatsapp" | "instagram" | "facebook" | "email" | "google_calendar" | "zoom" | "razorpay" | "webhook" | "website_chat";

interface IntegrationDef {
  key: IntegrationKey;
  name: string;
  description: string;
  icon: typeof MessageSquare;
  color: string;
  connectLabel?: string;
}

const integrations: IntegrationDef[] = [
  { key: "whatsapp", name: "WhatsApp Cloud API", description: "Connect your WhatsApp Business account to automate replies and capture leads.", icon: MessageSquare, color: "text-success" },
  { key: "instagram", name: "Instagram Business", description: "Sync Instagram DMs and automate replies.", icon: Instagram, color: "text-chart-5" },
  { key: "facebook", name: "Facebook Messenger", description: "Sync Facebook page messages.", icon: Facebook, color: "text-primary" },
  { key: "email", name: "Email (SMTP/Gmail)", description: "Send and receive emails from the CRM.", icon: Mail, color: "text-warning" },
  { key: "google_calendar", name: "Google Calendar", description: "Sync appointments and site visits.", icon: Calendar, color: "text-info" },
  { key: "zoom", name: "Zoom", description: "Automatically create Zoom meetings when appointments are booked.", icon: Video, color: "text-primary" },
  { key: "razorpay", name: "Razorpay", description: "Accept payments for bookings and services directly inside the CRM.", icon: CreditCard, color: "text-warning" },
  { key: "webhook", name: "Webhook Integration", description: "Send CRM events to external systems using webhooks.", icon: Webhook, color: "text-chart-5", connectLabel: "Create Webhook" },
  { key: "website_chat", name: "Website Chat Widget", description: "Add an AI-powered chat widget to your website to automatically answer visitor questions and capture leads.", icon: Globe, color: "text-success", connectLabel: "Setup Widget" },
];

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function Integrations() {
  const [configs, setConfigs] = useState<Record<string, any>>({});
  const [webhookUrl, setWebhookUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ key: IntegrationKey; mode: "connect" | "settings" } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/integrations`, { headers: getAuthHeaders() }).then((r) => (r.ok ? r.json() : {})),
      fetch(`${API_URL}/api/config`).then((r) => (r.ok ? r.json() : {})),
    ])
      .then(([integrations, cfg]) => {
        setConfigs(integrations || {});
        setWebhookUrl(cfg?.webhookUrl || `${API_URL}/webhooks/meta`);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isConnected = (key: IntegrationKey) => !!configs[key];

  const handleDisconnect = async (key: IntegrationKey) => {
    try {
      const res = await fetch(`${API_URL}/api/integrations/${key}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setConfigs((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        toast({ title: "Disconnected", description: `${integrations.find((i) => i.key === key)?.name} has been disconnected.` });
      } else {
        const data = await res.json().catch(() => ({}));
        toast({ title: "Error", description: data.message || "Failed to disconnect", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to disconnect", variant: "destructive" });
    }
  };

  const handleSaveConfig = (key: string) => async (config: any) => {
    if (config === null) {
      try {
        const res = await fetch(`${API_URL}/api/integrations/${key}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          setConfigs((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }
      } catch {
        // ignore
      }
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/integrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ platform: key, config }),
      });
      if (res.ok) {
        setConfigs((p) => ({ ...p, [key]: config }));
      } else {
        const data = await res.json().catch(() => ({}));
        toast({ title: "Error", description: data.message || "Failed to save", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to save integration", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Integrations</h1>
        <p className="text-muted-foreground">Connect your channels and tools.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((i) => (
          <IntegrationCard
            key={i.key}
            name={i.name}
            description={i.description}
            icon={i.icon}
            color={i.color}
            isConnected={isConnected(i.key)}
            onConnect={() => setModal({ key: i.key, mode: "connect" })}
            onSettings={() => setModal({ key: i.key, mode: "settings" })}
            onDisconnect={() => handleDisconnect(i.key)}
            connectLabel={i.connectLabel}
          />
        ))}
      </div>

      <WhatsAppModal open={modal?.key === "whatsapp"} onOpenChange={(open) => !open && setModal(null)} initialConfig={{ ...configs.whatsapp, webhookUrl: configs.whatsapp?.webhookUrl || webhookUrl }} onSave={handleSaveConfig("whatsapp")} />
      <InstagramModal open={modal?.key === "instagram"} onOpenChange={(open) => !open && setModal(null)} initialConfig={{ ...configs.instagram, webhookUrl: configs.instagram?.webhookUrl || webhookUrl }} onSave={handleSaveConfig("instagram")} />
      <FacebookModal open={modal?.key === "facebook"} onOpenChange={(open) => !open && setModal(null)} initialConfig={{ ...configs.facebook, webhookUrl: configs.facebook?.webhookUrl || webhookUrl }} onSave={handleSaveConfig("facebook")} />
      <EmailModal open={modal?.key === "email"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.email} onSave={handleSaveConfig("email")} />
      <GoogleCalendarModal open={modal?.key === "google_calendar"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.google_calendar} onSave={handleSaveConfig("google_calendar")} />
      <ZoomModal open={modal?.key === "zoom"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.zoom} onSave={handleSaveConfig("zoom")} />
      <RazorpayModal open={modal?.key === "razorpay"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.razorpay} onSave={handleSaveConfig("razorpay")} />
      <WebhookModal open={modal?.key === "webhook"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.webhook} onSave={handleSaveConfig("webhook")} />
      <WebsiteChatWidgetModal open={modal?.key === "website_chat"} onOpenChange={(open) => !open && setModal(null)} initialConfig={configs.website_chat} onSave={handleSaveConfig("website_chat")} />
    </div>
  );
}
