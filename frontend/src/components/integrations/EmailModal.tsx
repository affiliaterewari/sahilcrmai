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
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Mail } from "lucide-react";

interface EmailConfig {
  method: "gmail" | "smtp" | "";
  gmailEmail: string;
  emailAddress: string;
  smtpHost: string;
  smtpPort: string;
  imapHost: string;
  imapPort: string;
  password: string;
  enableAIReplies: boolean;
}

const defaultConfig: EmailConfig = {
  method: "",
  gmailEmail: "",
  emailAddress: "",
  smtpHost: "",
  smtpPort: "587",
  imapHost: "",
  imapPort: "993",
  password: "",
  enableAIReplies: false,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: EmailConfig | null;
  onSave: (config: EmailConfig) => void;
}

export function EmailModal({ open, onOpenChange, initialConfig, onSave }: Props) {
  const [config, setConfig] = useState<EmailConfig>(initialConfig || defaultConfig);
  const [gmailConnecting, setGmailConnecting] = useState(false);

  const gmailConnected = config.method === "gmail";

  const handleGmail = () => {
    setGmailConnecting(true);
    setTimeout(() => {
      setGmailConnecting(false);
      setConfig((c) => ({
        ...c,
        method: "gmail",
        gmailEmail: "user@gmail.com",
      }));
      toast({ title: "Gmail Connected", description: "Gmail account linked successfully." });
    }, 2000);
  };

  const handleGmailDisconnect = () => {
    setConfig((c) => ({ ...c, method: "", gmailEmail: "" }));
    toast({ title: "Gmail Disconnected" });
  };

  const handleSave = () => {
    if (config.method === "gmail") {
      onSave(config);
      onOpenChange(false);
      toast({ title: "Email Connected", description: "Gmail integration saved." });
      return;
    }
    if (!config.emailAddress) {
      toast({ title: "Missing fields", description: "Please provide an email address.", variant: "destructive" });
      return;
    }
    onSave({ ...config, method: "smtp" });
    onOpenChange(false);
    toast({ title: "Email Connected", description: "SMTP email settings saved." });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Email Integration</DialogTitle>
          <DialogDescription>Connect via Gmail API or configure SMTP manually.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {/* Gmail OAuth */}
          {!gmailConnected ? (
            <Button onClick={handleGmail} disabled={gmailConnecting} variant="outline" className="w-full">
              {gmailConnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
              {gmailConnecting ? "Connecting Gmail..." : "Connect Gmail"}
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" /> Gmail Connected
              </div>
              <div className="rounded-lg border p-3">
                <Label className="text-xs text-muted-foreground">Connected Email</Label>
                <p className="text-sm font-medium text-foreground">{config.gmailEmail}</p>
              </div>
              <Button variant="destructive" size="sm" onClick={handleGmailDisconnect}>Disconnect Gmail</Button>
            </div>
          )}

          {!gmailConnected && (
            <>
              <div className="flex items-center gap-2">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">or manual SMTP setup</span>
                <Separator className="flex-1" />
              </div>

              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input value={config.emailAddress} onChange={(e) => setConfig((c) => ({ ...c, emailAddress: e.target.value }))} placeholder="your@email.com" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>SMTP Host</Label>
                  <Input value={config.smtpHost} onChange={(e) => setConfig((c) => ({ ...c, smtpHost: e.target.value }))} placeholder="smtp.gmail.com" />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Port</Label>
                  <Input value={config.smtpPort} onChange={(e) => setConfig((c) => ({ ...c, smtpPort: e.target.value }))} placeholder="587" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>IMAP Host</Label>
                  <Input value={config.imapHost} onChange={(e) => setConfig((c) => ({ ...c, imapHost: e.target.value }))} placeholder="imap.gmail.com" />
                </div>
                <div className="space-y-2">
                  <Label>IMAP Port</Label>
                  <Input value={config.imapPort} onChange={(e) => setConfig((c) => ({ ...c, imapPort: e.target.value }))} placeholder="993" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={config.password} onChange={(e) => setConfig((c) => ({ ...c, password: e.target.value }))} placeholder="••••••••" />
              </div>
            </>
          )}

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium text-foreground">Enable AI Auto Replies</p>
              <p className="text-xs text-muted-foreground">Automatically respond to incoming emails using AI</p>
            </div>
            <Switch checked={config.enableAIReplies} onCheckedChange={(v) => setConfig((c) => ({ ...c, enableAIReplies: v }))} />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save & Connect</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
