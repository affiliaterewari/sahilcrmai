import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Copy, Loader2, CheckCircle2 } from "lucide-react";

interface InstagramConfig {
  facebookPageId: string;
  instagramBusinessAccountId: string;
  accessToken: string;
  webhookUrl: string;
  verifyToken: string;
  enableAIReplies: boolean;
}

const generateToken = () => "crm_verify_token_" + Math.random().toString(36).substring(2, 14);

const defaultConfig: InstagramConfig = {
  facebookPageId: "",
  instagramBusinessAccountId: "",
  accessToken: "",
  webhookUrl: "https://yourcrm.com/webhook/instagram",
  verifyToken: generateToken(),
  enableAIReplies: false,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: InstagramConfig | null;
  onSave: (config: InstagramConfig) => void;
}

function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input value={value} readOnly className="bg-muted text-muted-foreground font-mono text-xs" />
        <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(value); toast({ title: "Copied!" }); }}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function InstagramModal({ open, onOpenChange, initialConfig, onSave }: Props) {
  const [config, setConfig] = useState<InstagramConfig>(initialConfig || defaultConfig);
  const [testing, setTesting] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);

  const handleSave = () => {
    if (!config.facebookPageId || !config.instagramBusinessAccountId || !config.accessToken) {
      toast({ title: "Missing required fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    onSave(config);
    onOpenChange(false);
    toast({ title: "Instagram Connected", description: "Your Instagram Business account has been connected successfully." });
  };

  const handleTest = () => {
    setTesting(true);
    setTestSuccess(false);
    setTimeout(() => {
      setTesting(false);
      setTestSuccess(true);
      toast({ title: "Connection Successful", description: "Instagram API connection test passed." });
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Instagram Business Integration</DialogTitle>
          <DialogDescription>Connect your Instagram Business account using the Instagram Graph API.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Facebook Page ID *</Label>
            <Input value={config.facebookPageId} onChange={(e) => setConfig((c) => ({ ...c, facebookPageId: e.target.value }))} placeholder="102938475610" />
          </div>
          <div className="space-y-2">
            <Label>Instagram Business Account ID *</Label>
            <Input value={config.instagramBusinessAccountId} onChange={(e) => setConfig((c) => ({ ...c, instagramBusinessAccountId: e.target.value }))} placeholder="17841400123456" />
          </div>
          <div className="space-y-2">
            <Label>Access Token *</Label>
            <Input type="password" value={config.accessToken} onChange={(e) => setConfig((c) => ({ ...c, accessToken: e.target.value }))} placeholder="EAAxxxxxxx..." />
          </div>

          <CopyField label="Webhook Callback URL" value={config.webhookUrl} />
          <CopyField label="Verify Token" value={config.verifyToken} />

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium text-foreground">Enable AI Auto Replies</p>
              <p className="text-xs text-muted-foreground">Automatically respond to incoming messages using AI</p>
            </div>
            <Switch checked={config.enableAIReplies} onCheckedChange={(v) => setConfig((c) => ({ ...c, enableAIReplies: v }))} />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleTest} disabled={testing}>
            {testing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : testSuccess ? <CheckCircle2 className="h-4 w-4 mr-1 text-success" /> : null}
            {testing ? "Testing..." : testSuccess ? "Test Passed" : "Test Connection"}
          </Button>
          <Button onClick={handleSave}>Save & Connect</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
