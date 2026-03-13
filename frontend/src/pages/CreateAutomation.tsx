import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const triggers = [
  "New Lead Created",
  "Lead Replied",
  "New WhatsApp Message",
  "Site Visit Scheduled",
  "Property Inquiry",
  "Manual Trigger",
];

const actions = [
  "Send WhatsApp Message",
  "Send Template Message",
  "Assign Lead to Agent",
  "Add Tag to Lead",
  "Create Calendar Event",
  "Send Follow-up Message",
];

const messagingActions = [
  "Send WhatsApp Message",
  "Send Template Message",
  "Send Follow-up Message",
];

export default function CreateAutomation() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [trigger, setTrigger] = useState("");
  const [action, setAction] = useState("");
  const [message, setMessage] = useState("");
  const [active, setActive] = useState(true);

  const showMessage = messagingActions.includes(action);

  const handleSave = () => {
    if (!name.trim()) {
      toast({ title: "Validation Error", description: "Please enter an automation name.", variant: "destructive" });
      return;
    }
    if (!trigger) {
      toast({ title: "Validation Error", description: "Please select a trigger.", variant: "destructive" });
      return;
    }
    if (!action) {
      toast({ title: "Validation Error", description: "Please select an action.", variant: "destructive" });
      return;
    }
    toast({ title: "Automation Created", description: `"${name}" has been saved successfully.` });
    navigate("/automation");
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Create Automation</h1>
        <p className="text-muted-foreground">Build automated workflows easily without technical knowledge.</p>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Automation Info</CardTitle>
          <CardDescription>Give your automation a name and description.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Automation Name</Label>
            <Input id="name" placeholder="New Lead Welcome Message" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Automation Description</Label>
            <Textarea id="desc" placeholder="Automatically send a welcome message when a new lead is created." value={description} onChange={e => setDescription(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* Trigger */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Choose Trigger</CardTitle>
          <CardDescription>Select what starts this automation.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={trigger} onValueChange={setTrigger}>
            <SelectTrigger>
              <SelectValue placeholder="Select a trigger..." />
            </SelectTrigger>
            <SelectContent>
              {triggers.map(t => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Action */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Choose Action</CardTitle>
          <CardDescription>Select what happens when the trigger fires.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={action} onValueChange={setAction}>
            <SelectTrigger>
              <SelectValue placeholder="Select an action..." />
            </SelectTrigger>
            <SelectContent>
              {actions.map(a => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Message */}
      {showMessage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Message Content</CardTitle>
            <CardDescription>Write the message to send when this automation runs.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Hi {{name}}, thank you for contacting us. How can we assist you today?"
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </CardContent>
        </Card>
      )}

      {/* Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Automation Status</CardTitle>
          <CardDescription>Set whether this automation is active immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Switch checked={active} onCheckedChange={setActive} />
            <Label>{active ? "Active" : "Paused"}</Label>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={handleSave}>Save Automation</Button>
        <Button variant="outline" onClick={() => navigate("/automation")}>Cancel</Button>
      </div>
    </div>
  );
}
