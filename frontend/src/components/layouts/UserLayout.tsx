import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { UserSidebar } from "./UserSidebar";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen } from "lucide-react";
import FloatingAIChat from "@/components/FloatingAIChat";

const routeLabels: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/leads": "Leads",
  "/conversations": "Conversations",
  "/properties": "Properties",
  "/calendar": "Calendar",
  "/ai-settings": "AI Settings",
  "/automation": "Automation",
  "/automation/create": "Create Automation",
  "/analytics": "Analytics",
  "/integrations": "Integrations",
  "/team": "Team",
  "/notifications": "Notifications",
  "/billing": "Billing",
  "/settings": "Settings",
  "/support": "Support",
  "/whatsapp/campaigns": "Campaigns",
  "/whatsapp/campaigns/create": "Create Campaign",
  "/whatsapp/templates": "Templates",
  "/whatsapp/templates/create": "Create Template",
  "/travel-packages": "Travel Packages",
  "/bookings": "Bookings",
  "/cars": "Cars",
  "/products-services": "Products / Services",
  "/setup-guide": "Setup Guide",
};

const routeGroups: Record<string, string> = {
  "/leads": "Manage",
  "/conversations": "Manage",
  "/properties": "Manage",
  "/calendar": "Manage",
  "/travel-packages": "Manage",
  "/bookings": "Manage",
  "/cars": "Manage",
  "/products-services": "Manage",
  "/ai-settings": "AI & Automation",
  "/automation": "AI & Automation",
  "/automation/create": "AI & Automation",
  "/analytics": "Reports",
  "/integrations": "Settings",
  "/team": "Settings",
  "/notifications": "Settings",
  "/billing": "Settings",
  "/settings": "Settings",
  "/support": "Help",
  "/setup-guide": "Help",
  "/whatsapp/campaigns": "WhatsApp",
  "/whatsapp/campaigns/create": "WhatsApp",
  "/whatsapp/templates": "WhatsApp",
  "/whatsapp/templates/create": "WhatsApp",
};

export default function UserLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const pageLabel = routeLabels[currentPath] || "Page";
  const group = routeGroups[currentPath];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <UserSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center border-b border-border px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
            <SidebarTrigger className="mr-4" />
            <Breadcrumb className="flex-1 hidden md:block">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink className="cursor-pointer" onClick={() => navigate("/dashboard")}>Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                {group && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <span className="text-sm text-muted-foreground">{group}</span>
                    </BreadcrumbItem>
                  </>
                )}
                {currentPath !== "/dashboard" && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{pageLabel}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="outline" className="gap-2" onClick={() => navigate("/setup-guide")}>
                <BookOpen className="h-3.5 w-3.5" />
                Setup Guide
              </Button>
              <Button size="sm" className="gap-2" onClick={() => navigate("/support?category=Request+Onboarding")}>
                Request Onboarding
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
        <FloatingAIChat />
      </div>
    </SidebarProvider>
  );
}
