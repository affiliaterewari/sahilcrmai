import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

const METRICS = [
  { label: "Leads Handled by AI Today", value: "142" },
  { label: "Site Visits Scheduled by AI", value: "18" },
  { label: "Average Response Time", value: "1.2s" },
  { label: "Human Takeover Rate", value: "8%" },
];

export default function AIAnalyticsCard() {
  return (
    <Card className="shadow-brand-sm lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          AI Performance Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {METRICS.map((m) => (
            <div key={m.label} className="text-center p-3 rounded-lg border border-border bg-muted/30">
              <p className="text-2xl font-bold text-foreground">{m.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
