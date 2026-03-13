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
  LayoutDashboard, Users, MessageSquare, Building2, Calendar,
  Bot, Zap, BarChart3, Plug, UserPlus, Bell, CreditCard, Settings, LogOut, LifeBuoy,
  Send, FileText, Plane, Car, Package, ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BusinessType } from "@/contexts/AuthContext";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

function getMainItems(businessType?: BusinessType): NavItem[] {
  const base: NavItem[] = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Leads", url: "/leads", icon: Users },
    { title: "Conversations", url: "/conversations", icon: MessageSquare },
  ];

  if (businessType === "real_estate") {
    base.push({ title: "Properties", url: "/properties", icon: Building2 });
    base.push({ title: "Calendar", url: "/calendar", icon: Calendar });
  } else if (businessType === "travel_agency") {
    base.push({ title: "Travel Packages", url: "/travel-packages", icon: Plane });
    base.push({ title: "Bookings", url: "/bookings", icon: ClipboardList });
  } else if (businessType === "car_dealership") {
    base.push({ title: "Cars", url: "/cars", icon: Car });
    base.push({ title: "Calendar", url: "/calendar", icon: Calendar });
  } else {
    // hospital, institute, restaurant, service, ecommerce, gym, other
    base.push({ title: "Products / Services", url: "/products-services", icon: Package });
    base.push({ title: "Calendar", url: "/calendar", icon: Calendar });
  }

  return base;
}

const aiItems: NavItem[] = [
  { title: "AI Settings", url: "/ai-settings", icon: Bot },
  { title: "Automation", url: "/automation", icon: Zap },
];

const whatsappItems: NavItem[] = [
  { title: "Campaigns", url: "/whatsapp/campaigns", icon: Send },
  { title: "Templates", url: "/whatsapp/templates", icon: FileText },
];

const moreItems: NavItem[] = [
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Integrations", url: "/integrations", icon: Plug },
  { title: "Team", url: "/team", icon: UserPlus },
  { title: "Notifications", url: "/notifications", icon: Bell },
  { title: "Billing", url: "/billing", icon: CreditCard },
  { title: "Settings", url: "/settings", icon: Settings },
  { title: "Support", url: "/support", icon: LifeBuoy },
];

export function UserSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { logout, user } = useAuth();
  const location = useLocation();

  const mainItems = getMainItems(user?.businessType);

  const renderItems = (items: NavItem[]) =>
    items.map((item) => (
      <SidebarMenuItem key={item.title}>
        <SidebarMenuButton asChild isActive={location.pathname === item.url}>
          <NavLink to={item.url} className="hover:bg-sidebar-accent/50" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
            <item.icon className="h-4 w-4" />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ));

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && <span className="font-bold text-foreground text-lg">RealAI</span>}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(mainItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>AI & Automation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(aiItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>WhatsApp</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(whatsappItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>More</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(moreItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {!collapsed && user && (
          <div className="flex items-center gap-3 mb-3 px-1">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.subscription?.plan} Plan</p>
            </div>
          </div>
        )}
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={logout}>
          <LogOut className="h-4 w-4 mr-2" />
          {!collapsed && "Sign out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
