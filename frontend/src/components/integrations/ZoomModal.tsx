import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface ZoomConfig {
  accountId: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
}

const defaultConfig: ZoomConfig = { accountId: "", clientId: "", clientSecret: "", webhookSecret: "" };

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: ZoomConfig | null;
  onSave: (config: ZoomConfig) => void;
}

export function ZoomModal({ open, onOpenChange, initialConfig, onSave }: Props) {
  const [config, setConfig] = useState<ZoomConfig>(initialConfig || defaultConfig);
  const [connecting, setConnecting] = useState(false);
  const isConnected = !!initialConfig;

  const handleConnect = () => {
    if (!config.accountId || !config.clientId || !config.clientSecret) {
      toast({ title: "Missing required fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      onSave(config);
      onOpenChange(false);
      toast({ title: "Zoom Connected", description: "Your Zoom account has been connected successfully." });
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Zoom Integration</DialogTitle>
          <DialogDescription>Connect your Zoom account to automatically create meetings.</DialogDescription>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4 py-2">
            <div className="rounded-lg border p-4 space-y-2">
              <p className="text-sm font-medium text-success">Zoom Connected</p>
              <p className="text-sm text-muted-foreground">Account ID: ********</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Zoom Account ID *</Label>
              <Input value={config.accountId} onChange={(e) => setConfig(c => ({ ...c, accountId: e.target.value }))} placeholder="Enter Zoom Account ID" />
            </div>
            <div className="space-y-2">
              <Label>Zoom Client ID *</Label>
              <Input value={config.clientId} onChange={(e) => setConfig(c => ({ ...c, clientId: e.target.value }))} placeholder="Enter Zoom Client ID" />
            </div>
            <div className="space-y-2">
              <Label>Zoom Client Secret *</Label>
              <Input type="password" value={config.clientSecret} onChange={(e) => setConfig(c => ({ ...c, clientSecret: e.target.value }))} placeholder="Enter Zoom Client Secret" />
            </div>
            <div className="space-y-2">
              <Label>Webhook Secret (Optional)</Label>
              <Input type="password" value={config.webhookSecret} onChange={(e) => setConfig(c => ({ ...c, webhookSecret: e.target.value }))} placeholder="Enter Webhook Secret (optional)" />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {!isConnected && (
            <Button onClick={handleConnect} disabled={connecting}>
              {connecting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {connecting ? "Connecting..." : "Connect Zoom"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
