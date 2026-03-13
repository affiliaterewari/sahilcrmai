import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export interface TeamMember {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited" | "inactive" | "suspended";
  department: string;
  inboxAccess: string;
  conversationsHandled?: number;
  avgResponseTime?: number;
}

interface TeamContextType {
  members: TeamMember[];
  setMembers: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  refreshMembers: () => Promise<void>;
  activeAgents: string[];
}

const TeamContext = createContext<TeamContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

export function TeamProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<TeamMember[]>([]);

  const refreshMembers = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/team/members`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setMembers(Array.isArray(data) ? data.map((r: any) => ({
          id: r.id,
          name: r.name || "",
          email: r.email || "",
          role: r.role || "Agent",
          status: r.status || "invited",
          department: r.department || "Sales",
          inboxAccess: r.inboxAccess || r.inbox_access || "All Conversations",
          conversationsHandled: r.conversationsHandled ?? 0,
          avgResponseTime: r.avgResponseTime,
        })) : []);
      }
    } catch {
      // keep existing
    }
  }, []);

  useEffect(() => {
    refreshMembers();
  }, [refreshMembers]);

  const activeAgents = members
    .filter((m) => m.status === "active")
    .map((m) => `${m.name.split(" ")[0]} (${m.department})`);

  return (
    <TeamContext.Provider value={{ members, setMembers, refreshMembers, activeAgents }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error("useTeam must be used within TeamProvider");
  return ctx;
}
