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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Calendar } from "lucide-react";

interface GoogleCalendarConfig {
  googleAccount: string;
  calendarName: string;
  enableAIReplies: boolean;
}

const defaultConfig: GoogleCalendarConfig = {
  googleAccount: "",
  calendarName: "",
  enableAIReplies: false,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: GoogleCalendarConfig | null;
  onSave: (config: GoogleCalendarConfig) => void;
}

export function GoogleCalendarModal({ open, onOpenChange, initialConfig, onSave }: Props) {
  const [config, setConfig] = useState<GoogleCalendarConfig>(initialConfig || defaultConfig);
  const [connected, setConnected] = useState(!!initialConfig?.googleAccount);
  const [connecting, setConnecting] = useState(false);

  const handleConnect = () => {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setConnected(true);
      setConfig((c) => ({ ...c, googleAccount: "user@gmail.com", calendarName: "Primary Calendar" }));
      toast({ title: "Google Calendar Connected", description: "Your Google account has been linked." });
    }, 2000);
  };

  const handleDisconnect = () => {
    setConnected(false);
    setConfig(defaultConfig);
    toast({ title: "Disconnected", description: "Google Calendar has been disconnected." });
  };

  const handleSave = () => {
    onSave(config);
    onOpenChange(false);
    toast({ title: "Google Calendar Saved", description: "Settings have been saved." });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Google Calendar Integration</DialogTitle>
          <DialogDescription>Sync appointments and site visits using Google Calendar API.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {!connected ? (
            <Button onClick={handleConnect} disabled={connecting} variant="outline" className="w-full">
              {connecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Calendar className="h-4 w-4 mr-2" />}
              {connecting ? "Connecting..." : "Connect Google Calendar"}
            </Button>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" /> Connected
                </div>
                <div className="rounded-lg border p-3 space-y-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Connected Email</Label>
                    <p className="text-sm font-medium text-foreground">{config.googleAccount}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Calendar</Label>
                    <p className="text-sm font-medium text-foreground">{config.calendarName}</p>
                  </div>
                </div>
              </div>

            </>
          )}
        </div>
        {connected && (
          <DialogFooter className="gap-2">
            <Button variant="destructive" onClick={handleDisconnect}>Disconnect</Button>
            <Button onClick={handleSave}>Save Settings</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
