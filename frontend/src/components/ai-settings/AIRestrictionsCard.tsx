import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShieldAlert } from "lucide-react";

interface Props {
  restrictions: string;
  setRestrictions: (v: string) => void;
}

export default function AIRestrictionsCard(props: Props) {
  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-primary" />
          AI Restrictions / Rules
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Label>Safety Rules</Label>
        <Textarea
          rows={5}
          placeholder={"Do not negotiate prices.\nDo not promise discounts.\nDo not confirm site visits without user confirmation."}
          value={props.restrictions}
          onChange={(e) => props.setRestrictions(e.target.value)}
          maxLength={2000}
        />
        <p className="text-xs text-muted-foreground">These rules will guide AI behavior and prevent unwanted actions.</p>
      </CardContent>
    </Card>
  );
}
