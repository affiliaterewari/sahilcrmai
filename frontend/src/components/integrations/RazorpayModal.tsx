import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Copy, Loader2 } from "lucide-react";

interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

const defaultConfig: RazorpayConfig = { keyId: "", keySecret: "", webhookSecret: "" };
const WEBHOOK_URL = "https://yourcrm.com/api/razorpay/webhook";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: RazorpayConfig | null;
  onSave: (config: RazorpayConfig) => void;
}

export function RazorpayModal({ open, onOpenChange, initialConfig, onSave }: Props) {
  const [config, setConfig] = useState<RazorpayConfig>(initialConfig || defaultConfig);
  const [connecting, setConnecting] = useState(false);
  const isConnected = !!initialConfig;

  const handleConnect = () => {
    if (!config.keyId || !config.keySecret || !config.webhookSecret) {
      toast({ title: "Missing required fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      onSave(config);
      onOpenChange(false);
      toast({ title: "Razorpay Connected", description: "Your Razorpay account has been connected successfully." });
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Razorpay Integration</DialogTitle>
          <DialogDescription>Accept payments for bookings and services directly inside the CRM.</DialogDescription>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4 py-2">
            <div className="rounded-lg border p-4 space-y-2">
              <p className="text-sm font-medium text-success">Razorpay Connected</p>
              <p className="text-sm text-muted-foreground">Key ID: ********</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Razorpay Key ID *</Label>
              <Input value={config.keyId} onChange={(e) => setConfig(c => ({ ...c, keyId: e.target.value }))} placeholder="Enter Razorpay Key ID" />
            </div>
            <div className="space-y-2">
              <Label>Razorpay Key Secret *</Label>
              <Input type="password" value={config.keySecret} onChange={(e) => setConfig(c => ({ ...c, keySecret: e.target.value }))} placeholder="Enter Razorpay Key Secret" />
            </div>
            <div className="space-y-2">
              <Label>Webhook Secret *</Label>
              <Input type="password" value={config.webhookSecret} onChange={(e) => setConfig(c => ({ ...c, webhookSecret: e.target.value }))} placeholder="Enter Webhook Secret" />
            </div>
            <div className="space-y-2">
              <Label>Webhook Callback URL</Label>
              <div className="flex gap-2">
                <Input value={WEBHOOK_URL} readOnly className="bg-muted text-muted-foreground font-mono text-xs" />
                <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(WEBHOOK_URL); toast({ title: "Copied!" }); }}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {!isConnected && (
            <Button onClick={handleConnect} disabled={connecting}>
              {connecting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {connecting ? "Connecting..." : "Connect Razorpay"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
