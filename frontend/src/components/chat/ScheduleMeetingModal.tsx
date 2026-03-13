import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const mockLists: Record<string, string[]> = {
  real_estate: [
    "3BHK Apartment - Andheri West",
    "2BHK Flat - Bandra East",
    "4BHK Villa - Powai",
    "1BHK Studio - Goregaon West",
  ],
  car_dealership: [
    "Honda City 2026 - White",
    "Hyundai Creta - Black",
    "Maruti Brezza - Silver",
    "Tata Nexon EV - Blue",
  ],
  travel_agency: [
    "Bali Honeymoon Package",
    "Europe 10-Day Tour",
    "Kerala Backwaters Retreat",
    "Rajasthan Heritage Tour",
  ],
  other: [
    "Premium Consultation",
    "Basic Service Plan",
    "Gold Membership",
    "Starter Package",
  ],
};

const businessConfig: Record<string, { title: string; fieldLabel: string }> = {
  real_estate: { title: "Schedule Site Visit", fieldLabel: "Property" },
  car_dealership: { title: "Book Test Drive", fieldLabel: "Car" },
  travel_agency: { title: "Schedule Consultation", fieldLabel: "Package" },
  other: { title: "Book Appointment", fieldLabel: "Product / Service" },
};

interface ScheduleMeetingModalProps {
  open: boolean;
  onClose: () => void;
  onSchedule: (details: { property: string; date: string; time: string }) => void;
}

export default function ScheduleMeetingModal({ open, onClose, onSchedule }: ScheduleMeetingModalProps) {
  const { user } = useAuth();
  const bt = user?.businessType || "real_estate";
  const config = businessConfig[bt] || businessConfig.other;
  const items = mockLists[bt] || mockLists.other;

  const [property, setProperty] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = () => {
    if (!property || !date || !time) return;
    onSchedule({ property, date, time });
    setProperty(""); setDate(""); setTime("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>{config.fieldLabel}</Label>
            <Select value={property} onValueChange={setProperty}>
              <SelectTrigger><SelectValue placeholder={`Select ${config.fieldLabel.toLowerCase()}`} /></SelectTrigger>
              <SelectContent>
                {items.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <Label>Time</Label>
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!property || !date || !time}>{config.title}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
