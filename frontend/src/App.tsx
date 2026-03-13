import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CalendarProvider } from "@/contexts/CalendarContext";
import { LeadStatusProvider } from "@/contexts/LeadStatusContext";
import { NotesProvider } from "@/contexts/NotesContext";
import { TeamProvider } from "@/contexts/TeamContext";
import { InventoryStatusProvider } from "@/contexts/InventoryStatusContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import UserLayout from "@/components/layouts/UserLayout";
import AdminLayout from "@/components/layouts/AdminLayout";

import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import ForgotPassword from "@/pages/ForgotPassword";
import AdminLogin from "@/pages/admin/AdminLogin";
import Dashboard from "@/pages/Dashboard";
import Leads from "@/pages/Leads";
import Conversations from "@/pages/Conversations";
import Properties from "@/pages/Properties";
import CalendarBooking from "@/pages/CalendarBooking";
import AISettings from "@/pages/AISettings";
import Automation from "@/pages/Automation";
import CreateAutomation from "@/pages/CreateAutomation";
import Analytics from "@/pages/Analytics";
import Integrations from "@/pages/Integrations";
import Team from "@/pages/Team";
import Notifications from "@/pages/Notifications";
import Billing from "@/pages/Billing";
import UserSettings from "@/pages/UserSettings";
import Support from "@/pages/Support";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminPlans from "@/pages/admin/AdminPlans";
import AdminPayments from "@/pages/admin/AdminPayments";
import AdminAIUsage from "@/pages/admin/AdminAIUsage";
import AdminTemplates from "@/pages/admin/AdminTemplates";
import AdminAnnouncements from "@/pages/admin/AdminAnnouncements";
import AdminSupport from "@/pages/admin/AdminSupport";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminLeads from "@/pages/admin/AdminLeads";
import AdminIntegrations from "@/pages/admin/AdminIntegrations";
import AdminRoles from "@/pages/admin/AdminRoles";
import AdminSubscriptions from "@/pages/admin/AdminSubscriptions";
import AdminTeam from "@/pages/admin/AdminTeam";
import AdminLogsSecurity from "@/pages/admin/AdminLogsSecurity";
import BookingPage from "@/pages/BookingPage";
import WhatsAppCampaigns from "@/pages/WhatsAppCampaigns";
import WhatsAppTemplates from "@/pages/WhatsAppTemplates";
import CreateCampaign from "@/pages/CreateCampaign";
import CreateTemplate from "@/pages/CreateTemplate";
import TravelPackages from "@/pages/TravelPackages";
import Bookings from "@/pages/Bookings";
import Cars from "@/pages/Cars";
import ProductsServices from "@/pages/ProductsServices";
import SetupGuide from "@/pages/SetupGuide";
import InviteSignup from "@/pages/InviteSignup";
import LandingPage from "@/pages/LandingPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  return (
  /* InventoryStatusProvider provides shared status state across all inventory pages */
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <LeadStatusProvider>
      <CalendarProvider>
      <NotesProvider>
      <TeamProvider>
      <InventoryStatusProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/book/:username" element={<BookingPage />} />
            <Route path="/team/invite-signup" element={<InviteSignup />} />

            {/* User Routes */}
            <Route element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/real-estate" element={<Dashboard />} />
              <Route path="/dashboard/car-dealer" element={<Dashboard />} />
              <Route path="/dashboard/travel" element={<Dashboard />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/conversations" element={<ErrorBoundary><Conversations /></ErrorBoundary>} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/calendar" element={<CalendarBooking />} />
              <Route path="/ai-settings" element={<AISettings />} />
              <Route path="/automation" element={<Automation />} />
              <Route path="/automation/create" element={<CreateAutomation />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/integrations" element={<Integrations />} />
              <Route path="/team" element={<Team />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/settings" element={<UserSettings />} />
              <Route path="/support" element={<Support />} />
              <Route path="/setup-guide" element={<SetupGuide />} />
              <Route path="/whatsapp/campaigns" element={<WhatsAppCampaigns />} />
              <Route path="/whatsapp/campaigns/create" element={<CreateCampaign />} />
              <Route path="/whatsapp/templates" element={<WhatsAppTemplates />} />
              <Route path="/whatsapp/templates/create" element={<CreateTemplate />} />
              <Route path="/travel-packages" element={<TravelPackages />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/cars" element={<Cars />} />
              <Route path="/products-services" element={<ProductsServices />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/leads" element={<AdminLeads />} />
              <Route path="/admin/plans" element={<AdminPlans />} />
              <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/ai-usage" element={<AdminAIUsage />} />
              <Route path="/admin/templates" element={<AdminTemplates />} />
              <Route path="/admin/integrations" element={<AdminIntegrations />} />
              <Route path="/admin/logs" element={<AdminLogsSecurity />} />
              <Route path="/admin/announcements" element={<AdminAnnouncements />} />
              <Route path="/admin/support" element={<AdminSupport />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/roles" element={<AdminRoles />} />
              <Route path="/admin/team" element={<AdminTeam />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </InventoryStatusProvider>
      </TeamProvider>
      </NotesProvider>
      </CalendarProvider>
      </LeadStatusProvider>
    </AuthProvider>
  </QueryClientProvider>
  );
};

export default App;
