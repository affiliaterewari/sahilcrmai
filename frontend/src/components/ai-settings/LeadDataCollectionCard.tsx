import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ClipboardList } from "lucide-react";

const BASE_FIELDS = ["Name", "Phone Number", "Budget", "Buying Timeline"];
const REAL_ESTATE_FIELDS = ["Preferred Location", "Property Type"];

interface Props {
  collectionFields: string[];
  setCollectionFields: (v: string[]) => void;
  businessType?: string;
}

export default function LeadDataCollectionCard(props: Props) {
  const toggle = (field: string) => {
    props.setCollectionFields(
      props.collectionFields.includes(field)
        ? props.collectionFields.filter((f) => f !== field)
        : [...props.collectionFields, field]
    );
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary" />
          Lead Data Collection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">Select data fields the AI should collect from leads.</p>
        {[...BASE_FIELDS, ...(props.businessType === "real_estate" ? REAL_ESTATE_FIELDS : [])].map((field) => (
          <label key={field} className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={props.collectionFields.includes(field)} onCheckedChange={() => toggle(field)} />
            {field}
          </label>
        ))}
      </CardContent>
    </Card>
  );
}
