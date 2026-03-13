import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface Props {
  workingDays: string[];
  setWorkingDays: (v: string[]) => void;
  startTime: string;
  setStartTime: (v: string) => void;
  endTime: string;
  setEndTime: (v: string) => void;
}

export default function WorkingHoursCard(props: Props) {
  const toggleDay = (day: string) => {
    props.setWorkingDays(
      props.workingDays.includes(day)
        ? props.workingDays.filter((d) => d !== day)
        : [...props.workingDays, day]
    );
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Working Hours
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Working Days</Label>
          <div className="flex flex-wrap gap-3">
            {DAYS.map((day) => (
              <label key={day} className="flex items-center gap-1.5 text-sm cursor-pointer">
                <Checkbox checked={props.workingDays.includes(day)} onCheckedChange={() => toggleDay(day)} />
                {day}
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Start Time</Label>
            <Input type="time" value={props.startTime} onChange={(e) => props.setStartTime(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>End Time</Label>
            <Input type="time" value={props.endTime} onChange={(e) => props.setEndTime(e.target.value)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
