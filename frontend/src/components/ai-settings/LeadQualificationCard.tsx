import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HelpCircle, Plus, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LeadQuestion {
  id: number;
  value: string;
}

interface Props {
  questions: LeadQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<LeadQuestion[]>>;
  budgetRange: string;
  setBudgetRange: (v: string) => void;
  propertyType: string;
  setPropertyType: (v: string) => void;
  buyingTimeline: string;
  setBuyingTimeline: (v: string) => void;
  loanRequired: string;
  setLoanRequired: (v: string) => void;
  businessType?: string;
}

export default function LeadQualificationCard(props: Props) {
  const addQuestion = () => {
    if (props.questions.length >= 10) return;
    props.setQuestions((prev) => [...prev, { id: Date.now(), value: "" }]);
  };

  const removeQuestion = (id: number) => {
    if (props.questions.length <= 1) return;
    props.setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: number, value: string) => {
    props.setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, value } : q)));
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          Lead Qualification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">Define the questions your AI agent should ask leads.</p>
        {props.questions.map((q, idx) => (
          <div key={q.id} className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-6 shrink-0">Q{idx + 1}</span>
            <Input
              placeholder={idx === 0 ? "What is your budget?" : idx === 1 ? "Which location are you interested in?" : idx === 2 ? "When do you want to schedule a site visit?" : "Enter your question"}
              value={q.value}
              onChange={(e) => updateQuestion(q.id, e.target.value)}
              maxLength={200}
            />
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeQuestion(q.id)} disabled={props.questions.length <= 1}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addQuestion} disabled={props.questions.length >= 10} className="w-full">
          <Plus className="h-4 w-4 mr-2" />Add Question {props.questions.length >= 10 && "(Max 10)"}
        </Button>

        <div className="border-t border-border pt-4 space-y-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Structured Qualification Fields</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Budget Range</Label>
              <Select value={props.budgetRange} onValueChange={props.setBudgetRange}>
                <SelectTrigger><SelectValue placeholder="Select budget range" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="under_50l">Under ₹50L</SelectItem>
                  <SelectItem value="50l_1cr">₹50L – ₹1Cr</SelectItem>
                  <SelectItem value="1cr_3cr">₹1Cr – ₹3Cr</SelectItem>
                  <SelectItem value="above_3cr">₹3Cr+</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {props.businessType === "real_estate" && (
              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={props.propertyType} onValueChange={props.setPropertyType}>
                  <SelectTrigger><SelectValue placeholder="Select property type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="villa">Villa</SelectItem>
                    <SelectItem value="plot">Plot</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Buying Timeline</Label>
              <Select value={props.buyingTimeline} onValueChange={props.setBuyingTimeline}>
                <SelectTrigger><SelectValue placeholder="Select timeline" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="1_3_months">1–3 Months</SelectItem>
                  <SelectItem value="3_6_months">3–6 Months</SelectItem>
                  <SelectItem value="exploring">Just Exploring</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Loan Requirement</Label>
              <Select value={props.loanRequired} onValueChange={props.setLoanRequired}>
                <SelectTrigger><SelectValue placeholder="Loan needed?" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
