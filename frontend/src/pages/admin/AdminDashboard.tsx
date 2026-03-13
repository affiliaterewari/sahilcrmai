import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, CreditCard, TrendingUp, Activity, ArrowUpRight, Plus, Clock,
  AlertTriangle, UserPlus, DollarSign, Bot, Target, MessageSquare, 
  Shield, BarChart3, Building2, Settings, Zap
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

const mainStats = [
  { label: "Total Users", value: "580", change: "+28%", icon: Users },
  { label: "Active Subscriptions", value: "412", change: "+12%", icon: CreditCard },
  { label: "MRR", value: "₹1.08L", change: "+17%", icon: TrendingUp },
  { label: "Trial Users", value: "96", change: "+8%", icon: Clock },
  { label: "New Users Today", value: "18", change: "+12%", icon: UserPlus },
  { label: "Revenue Today", value: "₹4,200", change: "+5%", icon: DollarSign },
  { label: "Failed Payments", value: "4", change: "-2", icon: AlertTriangle, isNegative: true },
  { label: "AI Messages Today", value: "2,340", change: "+45%", icon: Bot },
];

const aiUsageStats = [
  { label: "AI Replies Today", value: "2,340", icon: MessageSquare },
  { label: "AI Conversations", value: "1,100", icon: Bot },
  { label: "AI Leads Generated", value: "210", icon: Target },
  { label: "AI Accuracy Rate", value: "89%", icon: BarChart3 },
];

const recentActivity = [
  { type: "purchase", user: "Rahul Sharma", action: "purchased Pro Plan", time: "2 min ago", icon: CreditCard },
  { type: "ai", user: "AI Agent", action: "generated 24 replies", time: "5 min ago", icon: Bot },
  { type: "signup", user: "Amit Kumar", action: "new user signup", time: "8 min ago", icon: UserPlus },
  { type: "cancel", user: "Priya Singh", action: "subscription cancelled", time: "12 min ago", icon: Activity },
  { type: "integration", user: "Dev Patel", action: "WhatsApp connected", time: "15 min ago", icon: MessageSquare },
  { type: "purchase", user: "Ravi Gupta", action: "purchased Starter Plan", time: "18 min ago", icon: CreditCard },
];

const topCustomers = [
  { name: "ABC Realty", revenue: "₹15,000/month", plan: "Enterprise" },
  { name: "XYZ Motors", revenue: "₹12,000/month", plan: "Pro" },
  { name: "TravelGo", revenue: "₹10,000/month", plan: "Pro" },
  { name: "PropertyPlus", revenue: "₹8,500/month", plan: "Agency" },
  { name: "CarBazar", revenue: "₹7,200/month", plan: "Pro" },
];

const systemAlerts = [
  { type: "error", message: "4 Failed Payments", severity: "high" },
  { type: "warning", message: "2 Accounts Suspended", severity: "medium" },
  { type: "warning", message: "WhatsApp API disconnected (1 user)", severity: "medium" },
  { type: "info", message: "High AI usage detected", severity: "low" },
];

const subscriptionData = [
  { name: "Free Users", value: 72, fill: "hsl(var(--muted))" },
  { name: "Trial Users", value: 96, fill: "hsl(var(--primary))" },
  { name: "Paid Users", value: 412, fill: "hsl(var(--success))" },
  { name: "Cancelled Users", value: 34, fill: "hsl(var(--destructive))" },
];

const quickActions = [
  { title: "Create User", icon: UserPlus, url: "/admin/users" },
  { title: "Create Plan", icon: CreditCard, url: "/admin/plans" },
  { title: "Send Announcement", icon: MessageSquare, url: "/admin/announcements" },
  { title: "Failed Payments", icon: AlertTriangle, url: "/admin/payments" },
  { title: "Support Tickets", icon: Shield, url: "/admin/support" },
  { title: "System Settings", icon: Settings, url: "/admin/settings" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case "purchase": return "text-success";
      case "ai": return "text-primary";
      case "signup": return "text-info";
      case "cancel": return "text-destructive";
      case "integration": return "text-warning";
      default: return "text-muted-foreground";
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case "high": return "border-destructive bg-destructive/10 text-destructive";
      case "medium": return "border-warning bg-warning/10 text-warning";
      case "low": return "border-info bg-info/10 text-info";
      default: return "border-muted bg-muted/10 text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and key metrics.</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mainStats.map((stat) => (
          <Card key={stat.label} className="shadow-brand-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className="h-5 w-5 text-primary" />
                <span className={`flex items-center text-xs font-medium ${
                  stat.isNegative ? 'text-destructive' : 'text-success'
                }`}>
                  <ArrowUpRight className={`h-3 w-3 mr-0.5 ${
                    stat.isNegative ? 'rotate-45' : ''
                  }`} />
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts & Stats */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Usage Snapshot */}
          <Card className="shadow-brand-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-5 w-5" />
                AI Usage Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {aiUsageStats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="flex justify-center mb-2">
                      <stat.icon className="h-8 w-8 text-primary" />
                    </div>
                    <p className="text-lg font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Subscription Distribution */}
          <Card className="shadow-brand-sm">
            <CardHeader>
              <CardTitle className="text-base">Subscription Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={subscriptionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {subscriptionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Paying Customers - Removed */}

          {/* Quick Admin Actions */}
          <Card className="shadow-brand-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {quickActions.map((action) => (
                  <Button 
                    key={action.title}
                    variant="outline" 
                    className="h-auto p-4 flex flex-col gap-2"
                    onClick={() => navigate(action.url)}
                  >
                    <action.icon className="h-6 w-6 text-primary" />
                    <span className="text-sm font-medium">{action.title}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Activity & Alerts */}
        <div className="space-y-6">
          {/* Live Activity Feed */}
          <Card className="shadow-brand-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`p-1.5 rounded-full bg-muted ${getActivityTypeColor(activity.type)}`}>
                      <activity.icon className="h-3 w-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{activity.user}</span> {activity.action}
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Alerts */}
          <Card className="shadow-brand-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                System Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {systemAlerts.map((alert, index) => (
                  <div 
                    key={index} 
                    className={`p-3 rounded-lg border ${getAlertColor(alert.severity)}`}
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      <p className="text-sm font-medium">{alert.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}