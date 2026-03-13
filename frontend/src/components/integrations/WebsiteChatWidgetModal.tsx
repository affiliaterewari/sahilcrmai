import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface WebsiteChatWidgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialConfig?: any;
  onSave: (config: any) => void;
}

export function WebsiteChatWidgetModal({ open, onOpenChange, initialConfig, onSave }: WebsiteChatWidgetModalProps) {
  const [form, setForm] = useState({
    widgetName: initialConfig?.widgetName || "",
    welcomeMessage: initialConfig?.welcomeMessage || "Hi! How can we help you today?",
    primaryColor: initialConfig?.primaryColor || "#6366f1",
    position: initialConfig?.position || "bottom-right",
  });
  const [saving, setSaving] = useState(false);
  const isConnected = !!initialConfig;

  const scriptTag = `<script src="https://yourcrm.com/widget.js" data-agent-id="USER_ID"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptTag);
    toast({ title: "Copied", description: "Script tag copied to clipboard." });
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    onSave(form);
    setSaving(false);
    onOpenChange(false);
    toast({ title: "Widget Configured", description: "Website chat widget settings saved." });
  };

  const handleDisconnect = () => {
    onSave(null);
    onOpenChange(false);
    toast({ title: "Widget Removed", description: "Website chat widget has been removed." });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isConnected ? "Widget Settings" : "Setup Website Chat Widget"}</DialogTitle>
          <DialogDescription>Add an AI-powered chat widget to your website.</DialogDescription>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <p className="text-sm font-medium text-foreground">Widget Active</p>
              <p className="text-xs text-muted-foreground">Name: {initialConfig.widgetName || "Chat Widget"}</p>
              <p className="text-xs text-muted-foreground">Position: {initialConfig.position}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Installation Script</Label>
              <div className="flex gap-2">
                <Input readOnly value={scriptTag} className="text-xs font-mono" />
                <Button variant="outline" size="icon" className="shrink-0" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Separator />
            <Button variant="destructive" className="w-full" onClick={handleDisconnect}>
              Remove Widget
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Step 1 — Copy Installation Script</Label>
              <div className="flex gap-2">
                <Input readOnly value={scriptTag} className="text-xs font-mono" />
                <Button variant="outline" size="icon" className="shrink-0" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Copy the script above and paste it inside the {'<head>'} tag of your website.
              </p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-sm font-medium">Step 2 — Widget Settings</Label>
            </div>
            <div className="space-y-2">
              <Label>Widget Name</Label>
              <Input placeholder="e.g. Support Chat" value={form.widgetName} onChange={(e) => setForm({ ...form, widgetName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Welcome Message</Label>
              <Input placeholder="Hi! How can we help?" value={form.welcomeMessage} onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Primary Color</Label>
              <Input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-10 w-20 p-1" />
            </div>
            <div className="space-y-2">
              <Label>Position</Label>
              <Select value={form.position} onValueChange={(v) => setForm({ ...form, position: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  <SelectItem value="bottom-left">Bottom Left</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {!isConnected && (
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Widget Settings"}</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
