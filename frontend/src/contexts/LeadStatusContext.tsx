import React, { createContext, useContext, useState, useCallback } from "react";


export interface LeadStatus {
  value: string;
  label: string;
  emoji: string;
  color: string;
  isCustom?: boolean;
}

const defaultStatuses: LeadStatus[] = [
  { value: "new_lead", label: "New Lead", emoji: "🟢", color: "bg-success/10 text-success border-success/30" },
  { value: "contacted", label: "Contacted", emoji: "📞", color: "bg-primary/10 text-primary border-primary/30" },
  { value: "interested", label: "Interested", emoji: "⭐", color: "bg-warning/10 text-warning border-warning/30" },
  { value: "details_sent", label: "Details Sent", emoji: "📄", color: "bg-info/10 text-info border-info/30" },
  { value: "follow_up", label: "Follow Up", emoji: "🔁", color: "bg-chart-3/10 text-chart-3 border-chart-3/30" },
  { value: "negotiation", label: "Negotiation", emoji: "🤝", color: "bg-chart-2/10 text-chart-2 border-chart-2/30" },
  { value: "booking_done", label: "Booking Done", emoji: "💰", color: "bg-success/10 text-success border-success/30" },
  { value: "deal_closed", label: "Deal Closed", emoji: "✅", color: "bg-success/20 text-success border-success/30" },
];

const customColorPool = [
  "bg-chart-1/10 text-chart-1 border-chart-1/30",
  "bg-chart-4/10 text-chart-4 border-chart-4/30",
  "bg-chart-5/10 text-chart-5 border-chart-5/30",
  "bg-accent-foreground/10 text-accent-foreground border-accent-foreground/20",
  "bg-destructive/10 text-destructive border-destructive/20",
];

const emojiOptions = ["🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "⚪", "⚫", "🏷️", "📌", "🎯", "💎", "🚀", "🔔", "📊", "✨"];

interface LeadStatusContextType {
  statuses: LeadStatus[];
  addStatus: (label: string, emoji: string) => void;
  deleteStatus: (value: string) => void;
  getStatusByLabel: (label: string) => LeadStatus | undefined;
  getStatusByValue: (value: string) => LeadStatus | undefined;
  emojiOptions: string[];
}

const LeadStatusContext = createContext<LeadStatusContextType | null>(null);

export function LeadStatusProvider({ children }: { children: React.ReactNode }) {
  const [statuses, setStatuses] = useState<LeadStatus[]>(defaultStatuses);
  const [colorIdx, setColorIdx] = useState(0);

  const addStatus = useCallback((label: string, emoji: string) => {
    const value = label.toLowerCase().replace(/\s+/g, "_");
    if (statuses.find((s) => s.value === value)) return;
    const color = customColorPool[colorIdx % customColorPool.length];
    setColorIdx((i) => i + 1);
    setStatuses((prev) => [...prev, { value, label, emoji, color, isCustom: true }]);
  }, [statuses, colorIdx]);

  const deleteStatus = useCallback((value: string) => {
    setStatuses((prev) => prev.filter((s) => s.value !== value));
  }, []);

  const getStatusByLabel = useCallback((label: string) => statuses.find((s) => s.label === label), [statuses]);
  const getStatusByValue = useCallback((value: string) => statuses.find((s) => s.value === value), [statuses]);

  return (
    <LeadStatusContext.Provider value={{ statuses, addStatus, deleteStatus, getStatusByLabel, getStatusByValue, emojiOptions }}>
      {children}
    </LeadStatusContext.Provider>
  );
}

export function useLeadStatuses() {
  const ctx = useContext(LeadStatusContext);
  if (!ctx) throw new Error("useLeadStatuses must be used within LeadStatusProvider");
  return ctx;
}
