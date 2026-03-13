import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Phone, ShoppingBag, IndianRupee, Clock } from "lucide-react";

interface LeadData {
  name: string;
  contact: string;
  interestedIn: string;
  budget: string;
  timeline: string;
}

const defaultLead: LeadData = { name: "—", contact: "—", interestedIn: "—", budget: "—", timeline: "—" };

interface LeadQualificationPanelProps {
  leadId: number | null;
  lead?: { id: number; name?: string; phone?: string } | null;
}

const fields = [
  { icon: User, label: "Name", key: "name" as const },
  { icon: Phone, label: "Contact Information", key: "contact" as const },
  { icon: ShoppingBag, label: "Interested In", key: "interestedIn" as const },
  { icon: IndianRupee, label: "Budget", key: "budget" as const },
  { icon: Clock, label: "Timeline", key: "timeline" as const },
];

export default function LeadQualificationPanel({ leadId, lead }: LeadQualificationPanelProps) {
  const leadData: LeadData = lead
    ? {
        name: lead.name || "—",
        contact: lead.phone || "—",
        interestedIn: "—",
        budget: "—",
        timeline: "—",
      }
    : defaultLead;
  const leadVal = leadData;

  return (
    <Card className="shadow-brand-sm h-full flex flex-col">
      <div className="p-3 border-b border-border">
        <h3 className="font-semibold text-sm text-foreground">AI Collected Info</h3>
        <Badge variant="outline" className="mt-1 text-xs bg-success/10 text-success">AI Collected</Badge>
      </div>
      <div className="p-3 space-y-4 flex-1">
        {fields.map(({ icon: Icon, label, key }) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="h-3.5 w-3.5" />
              {label}
            </div>
            <p className="text-sm font-medium text-foreground pl-5">{leadVal[key]}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
