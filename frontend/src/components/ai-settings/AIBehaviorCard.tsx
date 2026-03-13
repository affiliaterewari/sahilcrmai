import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Settings2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  responseLength: string;
  setResponseLength: (v: string) => void;
  language: string;
  setLanguage: (v: string) => void;
  tone: string;
  setTone: (v: string) => void;
  agentPurpose: string;
  setAgentPurpose: (v: string) => void;
}

export default function AIBehaviorCard(props: Props) {
  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-primary" />
          AI Agent Configuration & Behavior
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>AI Agent Purpose <span className="text-destructive">*</span></Label>
          <Select value={props.agentPurpose} onValueChange={props.setAgentPurpose}>
            <SelectTrigger><SelectValue placeholder="Select agent purpose" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="lead_qualification">Lead Qualification Agent</SelectItem>
              <SelectItem value="customer_support">Customer Support Agent</SelectItem>
              <SelectItem value="sales">Sales Agent</SelectItem>
              <SelectItem value="appointment_booking">Appointment Booking Agent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Tone of Conversation</Label>
          <Select value={props.tone} onValueChange={props.setTone}>
            <SelectTrigger><SelectValue placeholder="Select conversation tone" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="sales_focused">Sales Focused</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>AI Response Length</Label>
          <Select value={props.responseLength} onValueChange={props.setResponseLength}>
            <SelectTrigger><SelectValue placeholder="Select response length" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="short">Short</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="detailed">Detailed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Conversation Language</Label>
          <Select value={props.language} onValueChange={props.setLanguage}>
            <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="english">English</SelectItem>
              <SelectItem value="hindi">Hindi</SelectItem>
              <SelectItem value="hinglish">Hinglish</SelectItem>
              <SelectItem value="auto">Auto Detect</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
