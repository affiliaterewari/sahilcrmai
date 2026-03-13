import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Plus, Paperclip, Home, CalendarDays, Car, Plane, Package, Briefcase } from "lucide-react";
import { useAuth, BusinessType } from "@/contexts/AuthContext";

interface ChatAttachmentMenuProps {
  onFileAttach: () => void;
  onSendProperty: () => void;
  onScheduleVisit: () => void;
}

export default function ChatAttachmentMenu({ onFileAttach, onSendProperty, onScheduleVisit }: ChatAttachmentMenuProps) {
  const { user } = useAuth();
  const bt = user?.businessType || "real_estate";

  const getBusinessActions = () => {
    switch (bt) {
      case "car_dealership":
        return [
          { label: "Send Car", icon: Car, handler: onSendProperty },
          { label: "Book Test Drive", icon: CalendarDays, handler: onScheduleVisit },
        ];
      case "travel_agency":
        return [
          { label: "Send Tour Package", icon: Package, handler: onSendProperty },
        ];
      case "real_estate":
        return [
          { label: "Send Property", icon: Home, handler: onSendProperty },
          { label: "Schedule Visit", icon: CalendarDays, handler: onScheduleVisit },
        ];
      default:
        return [
          { label: "Send Product / Service", icon: Briefcase, handler: onSendProperty },
          { label: "Book Appointment", icon: CalendarDays, handler: onScheduleVisit },
        ];
    }
  };

  const actions = getBusinessActions();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-full">
          <Plus className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuItem onClick={onFileAttach} className="gap-2">
          <Paperclip className="h-4 w-4" /> Attach File
        </DropdownMenuItem>
        {actions.map((a) => (
          <DropdownMenuItem key={a.label} onClick={a.handler} className="gap-2">
            <a.icon className="h-4 w-4" /> {a.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
