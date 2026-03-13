import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Plus, X } from "lucide-react";
import { useState } from "react";

interface Props {
  timeSlots: string[];
  setTimeSlots: (v: string[]) => void;
}

export default function SiteVisitCard(props: Props) {
  const [slotInput, setSlotInput] = useState("");

  const addSlot = () => {
    const trimmed = slotInput.trim();
    if (trimmed && !props.timeSlots.includes(trimmed)) {
      props.setTimeSlots([...props.timeSlots, trimmed]);
      setSlotInput("");
    }
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <CalendarCheck className="h-4 w-4 text-primary" />
          Site Visit Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Available Time Slots</Label>
          <div className="flex gap-2">
            <Input placeholder="e.g. 10:00 AM" value={slotInput} onChange={(e) => setSlotInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSlot())} />
            <Button type="button" variant="outline" size="sm" onClick={addSlot}>
              <Plus className="h-4 w-4 mr-1" />Add Slot
            </Button>
          </div>
          {props.timeSlots.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {props.timeSlots.map((slot) => (
                <Badge key={slot} variant="secondary" className="gap-1">
                  {slot}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => props.setTimeSlots(props.timeSlots.filter((s) => s !== slot))} />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
