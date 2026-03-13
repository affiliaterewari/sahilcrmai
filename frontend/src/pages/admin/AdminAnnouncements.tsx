import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Megaphone, Plus, Trash2, Clock, Users } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Announcement {
  id: number;
  title: string;
  message: string;
  audience: string;
  created: string;
}

const initialAnnouncements: Announcement[] = [
  { id: 1, title: "New AI Features Released", message: "We've added multi-language support and improved lead qualification accuracy by 40%.", audience: "All Users", created: "2 days ago" },
  { id: 2, title: "Scheduled Maintenance", message: "Platform will be under maintenance on Sunday 2AM–4AM IST. No data will be lost.", audience: "All Users", created: "5 days ago" },
  { id: 3, title: "Agency Plan: White Label Ready", message: "White label branding is now available for Agency plan users. Check settings to configure.", audience: "Agency Plan", created: "1 week ago" },
];

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("all");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: "Validation Error", description: "Title is required.", variant: "destructive" });
      return;
    }
    if (!message.trim()) {
      toast({ title: "Validation Error", description: "Message is required.", variant: "destructive" });
      return;
    }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));

    const audienceLabel = audience === "all" ? "All Users" : audience === "starter" ? "Starter Plan" : audience === "pro" ? "Pro Plan" : "Agency Plan";
    const newAnnouncement: Announcement = {
      id: Date.now(),
      title: title.trim(),
      message: message.trim(),
      audience: audienceLabel,
      created: "Just now",
    };

    setAnnouncements((prev) => [newAnnouncement, ...prev]);
    setTitle("");
    setMessage("");
    setAudience("all");
    setShowForm(false);
    setSaving(false);
    toast({ title: "Announcement Sent", description: `Announcement sent to ${audienceLabel}.` });
  };

  const handleDelete = (id: number) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    toast({ title: "Deleted", description: "Announcement removed." });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Announcements</h1>
          <p className="text-muted-foreground">Send announcements to your platform users.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          New Announcement
        </Button>
      </div>

      {showForm && (
        <Card className="shadow-brand-sm border-primary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-primary" />
              Create Announcement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Title <span className="text-destructive">*</span></Label>
              <Input placeholder="Announcement title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
            </div>
            <div className="space-y-2">
              <Label>Message <span className="text-destructive">*</span></Label>
              <Textarea rows={4} placeholder="Write your announcement message..." value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} />
            </div>
            <div className="space-y-2">
              <Label>Send To</Label>
              <Select value={audience} onValueChange={setAudience}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="starter">Starter Plan Users</SelectItem>
                  <SelectItem value="pro">Pro Plan Users</SelectItem>
                  <SelectItem value="agency">Agency Plan Users</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? "Sending..." : "Send Announcement"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {announcements.length === 0 && (
          <Card className="shadow-brand-sm"><CardContent className="p-8 text-center text-muted-foreground">No announcements yet.</CardContent></Card>
        )}
        {announcements.map((a) => (
          <Card key={a.id} className="shadow-brand-sm">
            <CardContent className="p-4 flex items-start gap-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Megaphone className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground">{a.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{a.message}</p>
                <div className="flex items-center gap-3 mt-2">
                  <Badge variant="outline" className="gap-1"><Users className="h-3 w-3" />{a.audience}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{a.created}</span>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleDelete(a.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
