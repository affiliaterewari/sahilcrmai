import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Target } from "lucide-react";

const BASE_GOALS = ["Qualify Leads", "Recommend Properties", "Collect Contact Details", "Answer FAQs"];
const REAL_ESTATE_GOAL = "Schedule Site Visits";

interface Props {
  goals: string[];
  setGoals: (v: string[]) => void;
  businessType?: string;
}

export default function ConversationGoalsCard(props: Props) {
  const toggle = (goal: string) => {
    props.setGoals(
      props.goals.includes(goal) ? props.goals.filter((g) => g !== goal) : [...props.goals, goal]
    );
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          AI Conversation Goals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {[...BASE_GOALS, ...(props.businessType === "real_estate" ? [REAL_ESTATE_GOAL] : [])].map((goal) => (
          <label key={goal} className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={props.goals.includes(goal)} onCheckedChange={() => toggle(goal)} />
            {goal}
          </label>
        ))}
      </CardContent>
    </Card>
  );
}
