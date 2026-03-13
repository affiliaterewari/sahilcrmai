import { createContext, useContext, useState, type ReactNode } from "react";
import {
  CheckCircle, Clock, CalendarCheck, Loader, CircleCheckBig, DollarSign, XCircle, PauseCircle, Tag, Palette
} from "lucide-react";

export interface InventoryStatus {
  value: string;
  label: string;
  icon: typeof CheckCircle;
  color: string;
  isCustom?: boolean;
}

export const defaultStatuses: InventoryStatus[] = [
  { value: "available", label: "Available", icon: CheckCircle, color: "bg-success/10 text-success border-success/30" },
  { value: "reserved", label: "Reserved", icon: Clock, color: "bg-warning/10 text-warning border-warning/30" },
  { value: "booked", label: "Booked", icon: CalendarCheck, color: "bg-info/10 text-info border-info/30" },
  { value: "in_progress", label: "In Progress", icon: Loader, color: "bg-chart-3/10 text-chart-3 border-chart-3/30" },
  { value: "completed", label: "Completed", icon: CircleCheckBig, color: "bg-success/20 text-success border-success/30" },
  { value: "sold", label: "Sold", icon: DollarSign, color: "bg-primary/10 text-primary border-primary/30" },
  { value: "cancelled", label: "Cancelled", icon: XCircle, color: "bg-destructive/10 text-destructive border-destructive/30" },
  { value: "on_hold", label: "On Hold", icon: PauseCircle, color: "bg-muted-foreground/10 text-muted-foreground border-muted-foreground/30" },
];

export const customColorOptions = [
  { label: "Red", value: "bg-destructive/10 text-destructive border-destructive/30" },
  { label: "Blue", value: "bg-primary/10 text-primary border-primary/30" },
  { label: "Green", value: "bg-success/10 text-success border-success/30" },
  { label: "Orange", value: "bg-warning/10 text-warning border-warning/30" },
  { label: "Purple", value: "bg-chart-5/10 text-chart-5 border-chart-5/30" },
  { label: "Teal", value: "bg-chart-3/10 text-chart-3 border-chart-3/30" },
];

export const customIconOptions = [
  { label: "Tag", icon: Tag },
  { label: "Check", icon: CheckCircle },
  { label: "Clock", icon: Clock },
  { label: "Calendar", icon: CalendarCheck },
  { label: "Dollar", icon: DollarSign },
  { label: "Palette", icon: Palette },
];

interface InventoryStatusContextType {
  statuses: InventoryStatus[];
  addStatus: (status: InventoryStatus) => void;
  deleteStatus: (value: string) => void;
  getStatusObj: (value: string) => InventoryStatus | undefined;
}

const InventoryStatusContext = createContext<InventoryStatusContextType | null>(null);

export function InventoryStatusProvider({ children }: { children: ReactNode }) {
  const [statuses, setStatuses] = useState<InventoryStatus[]>(defaultStatuses);

  const addStatus = (status: InventoryStatus) => {
    setStatuses((prev) => [...prev, status]);
  };

  const deleteStatus = (value: string) => {
    setStatuses((prev) => prev.filter((s) => s.value !== value));
  };

  const getStatusObj = (value: string) => statuses.find((s) => s.value === value);

  return (
    <InventoryStatusContext.Provider value={{ statuses, addStatus, deleteStatus, getStatusObj }}>
      {children}
    </InventoryStatusContext.Provider>
  );
}

export function useInventoryStatus(): InventoryStatusContextType {
  const ctx = useContext(InventoryStatusContext);
  if (!ctx) throw new Error("useInventoryStatus must be used within InventoryStatusProvider");
  return ctx;
}
