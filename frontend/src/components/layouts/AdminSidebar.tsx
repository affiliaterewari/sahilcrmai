import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard, Users, CreditCard, Activity, Bot, Megaphone,
  LifeBuoy, BarChart3, Settings, LogOut, Shield, MessageSquare,
  UserCheck, ShieldCheck, Wallet, UsersRound, FileSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const items = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Leads", url: "/admin/leads", icon: UserCheck },
  { title: "Plans", url: "/admin/plans", icon: CreditCard },
  { title: "Subscriptions", url: "/admin/subscriptions", icon: Wallet },
  { title: "Payments", url: "/admin/payments", icon: Activity },
  { title: "AI Usage", url: "/admin/ai-usage", icon: Bot },
  { title: "Templates", url: "/admin/templates", icon: MessageSquare },
  { title: "Announcements", url: "/admin/announcements", icon: Megaphone },
  { title: "Support", url: "/admin/support", icon: LifeBuoy },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Logs & Security", url: "/admin/logs", icon: FileSearch },
  { title: "Roles & Permissions", url: "/admin/roles", icon: ShieldCheck },
  { title: "Team", url: "/admin/team", icon: UsersRound },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        <div className="flex items-center gap-2 px-4 py-4">
          <Shield className="h-8 w-8 text-primary shrink-0" />
          {!collapsed && <span className="font-bold text-foreground text-lg">Admin</span>}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent/50" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={logout}>
          <LogOut className="h-4 w-4 mr-2" />
          {!collapsed && "Sign out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
