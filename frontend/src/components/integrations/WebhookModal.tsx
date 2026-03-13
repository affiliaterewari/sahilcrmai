import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";

interface WebhookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: any;
  onSave: (config: any) => void;
}

const eventTypes = [
  "New Lead Created",
  "Lead Updated",
  "Message Received",
  "Message Sent",
  "Appointment Booked",
  "Payment Received",
];

export function WebhookModal({ open, onOpenChange, initialConfig, onSave }: WebhookModalProps) {
  const [form, setForm] = useState({
    name: initialConfig?.name || "",
    url: initialConfig?.url || "",
    eventType: initialConfig?.eventType || "",
    secretKey: initialConfig?.secretKey || "",
  });
  const [saving, setSaving] = useState(false);
  const isConnected = !!initialConfig;

  const handleSave = async () => {
    if (!form.name.trim() || !form.url.trim() || !form.eventType) {
      toast({ title: "Validation Error", description: "Name, URL, and Event Type are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    onSave(form);
    setSaving(false);
    onOpenChange(false);
    toast({ title: "Webhook Saved", description: `Webhook "${form.name}" has been configured.` });
  };

  const handleDisconnect = () => {
    onSave(null);
    onOpenChange(false);
    toast({ title: "Webhook Removed", description: "Webhook has been removed." });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isConnected ? "Webhook Settings" : "Create Webhook"}</DialogTitle>
          <DialogDescription>Send CRM events to external systems using webhooks.</DialogDescription>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <p className="text-sm font-medium text-foreground">Webhook Active</p>
              <p className="text-xs text-muted-foreground">Name: {initialConfig.name}</p>
              <p className="text-xs text-muted-foreground">URL: {initialConfig.url}</p>
              <p className="text-xs text-muted-foreground">Event: {initialConfig.eventType}</p>
            </div>
            <Separator />
            <Button variant="destructive" className="w-full" onClick={handleDisconnect}>
              Remove Webhook
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Webhook Name <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Lead Notification" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Webhook URL <span className="text-destructive">*</span></Label>
              <Input placeholder="https://example.com/webhook" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Event Type <span className="text-destructive">*</span></Label>
              <Select value={form.eventType} onValueChange={(v) => setForm({ ...form, eventType: v })}>
                <SelectTrigger><SelectValue placeholder="Select event type" /></SelectTrigger>
                <SelectContent>
                  {eventTypes.map((et) => (
                    <SelectItem key={et} value={et}>{et}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Secret Key (Optional)</Label>
              <Input placeholder="Enter secret key" value={form.secretKey} onChange={(e) => setForm({ ...form, secretKey: e.target.value })} />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {!isConnected && (
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Webhook"}</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
