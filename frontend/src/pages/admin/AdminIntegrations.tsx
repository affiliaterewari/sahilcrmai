import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { MessageSquare, Instagram, Facebook, Mail, Globe, Settings, Plug } from "lucide-react";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  connected: boolean;
  settings: Record<string, string>;
}

const initialIntegrations: Integration[] = [
  { id: "whatsapp", name: "WhatsApp Cloud API", description: "Connect WhatsApp Business for messaging", icon: MessageSquare, color: "text-success", connected: true, settings: { phoneNumberId: "1234567890", businessAccountId: "9876543210", accessToken: "EAAx...hidden" } },
  { id: "instagram", name: "Instagram Messaging", description: "Connect Instagram DMs for lead capture", icon: Instagram, color: "text-chart-5", connected: true, settings: { pageId: "ig_page_001", accessToken: "IGQ...hidden" } },
  { id: "facebook", name: "Facebook Messenger", description: "Connect Facebook page messaging", icon: Facebook, color: "text-primary", connected: false, settings: {} },
  { id: "smtp", name: "SMTP Email", description: "Configure email sending via SMTP", icon: Mail, color: "text-warning", connected: true, settings: { host: "smtp.gmail.com", port: "587", username: "admin@company.com", password: "••••••••", senderEmail: "noreply@company.com" } },
  { id: "webhook", name: "Webhook", description: "Configure outgoing webhooks for events", icon: Globe, color: "text-accent-foreground", connected: false, settings: {} },
];

export default function AdminIntegrations() {
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeIntegration, setActiveIntegration] = useState<Integration | null>(null);

  const handleConnect = (id: string) => {
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: true } : i));
    toast({ title: "Connected", description: `Integration connected successfully.` });
  };

  const handleDisconnect = (id: string) => {
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: false } : i));
    toast({ title: "Disconnected" });
  };

  const openSettings = (integration: Integration) => {
    setActiveIntegration(integration);
    setSettingsOpen(true);
  };

  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Integrations</h1>
        <p className="text-muted-foreground">Manage platform integrations and API connections</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Plug className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{integrations.length}</p><p className="text-xs text-muted-foreground">Total Integrations</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Settings className="h-8 w-8 text-success" /><div><p className="text-2xl font-bold">{connectedCount}</p><p className="text-xs text-muted-foreground">Connected</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Globe className="h-8 w-8 text-muted-foreground" /><div><p className="text-2xl font-bold">{integrations.length - connectedCount}</p><p className="text-xs text-muted-foreground">Not Connected</p></div></div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration) => {
          const Icon = integration.icon;
          return (
            <Card key={integration.id}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Icon className={`h-6 w-6 ${integration.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium text-foreground">{integration.name}</h3>
                      <Badge variant="outline" className={integration.connected ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"}>
                        {integration.connected ? "Connected" : "Not Connected"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{integration.description}</p>
                    <div className="flex gap-2 mt-3">
                      {integration.connected ? (
                        <>
                          <Button variant="outline" size="sm" onClick={() => openSettings(integration)}>Settings</Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDisconnect(integration.id)}>Disconnect</Button>
                        </>
                      ) : (
                        <Button size="sm" onClick={() => handleConnect(integration.id)}>Connect</Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{activeIntegration?.name} Settings</SheetTitle>
            <SheetDescription>Configure integration parameters</SheetDescription>
          </SheetHeader>
          {activeIntegration && (
            <div className="mt-6 space-y-4">
              {Object.entries(activeIntegration.settings).map(([key, value]) => (
                <div key={key}>
                  <Label className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</Label>
                  <Input defaultValue={value} />
                </div>
              ))}
              <Button className="w-full" onClick={() => { setSettingsOpen(false); toast({ title: "Settings Saved" }); }}>Save Settings</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
