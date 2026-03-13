import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import {
  Users, MessageSquare, Bot, Building2, TrendingUp, ArrowUpRight, 
  Send, Megaphone, UserPlus, CheckCircle, Clock, Zap, Mail, Eye, Reply, AlertTriangle
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useCountUp } from "@/hooks/useCountUp";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { AnimatedCard } from "@/components/animations/AnimatedCard";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const chartData = [
  { name: "Mon", leads: 12, conversations: 34 },
  { name: "Tue", leads: 19, conversations: 42 },
  { name: "Wed", leads: 15, conversations: 38 },
  { name: "Thu", leads: 22, conversations: 55 },
  { name: "Fri", leads: 28, conversations: 61 },
  { name: "Sat", leads: 9, conversations: 20 },
  { name: "Sun", leads: 6, conversations: 15 },
];

interface QuickStatConfig {
  label: string;
  icon: any;
  color: string;
}

const quickStatConfigs: QuickStatConfig[] = [
  { label: "Total Messages", icon: MessageSquare, color: "text-primary" },
  { label: "AI Replies", icon: Bot, color: "text-chart-5" },
  { label: "Total Campaigns", icon: Megaphone, color: "text-warning" },
  { label: "Total Leads", icon: UserPlus, color: "text-success" },
  { label: "Active Campaigns", icon: Megaphone, color: "text-info" },
];

const recentCampaign = {
  name: "Diwali Offer",
  sent: 1200,
  delivered: 1150,
  replies: 150,
};

const activityFeed = [
  { id: 1, text: "AI replied to Rahul", time: "2 mins ago", icon: Bot },
  { id: 2, text: 'Campaign "Diwali Offer" sent', time: "15 mins ago", icon: Megaphone },
  { id: 3, text: "Lead assigned to Aman", time: "32 mins ago", icon: UserPlus },
  { id: 4, text: "Customer booked site visit", time: "1 hour ago", icon: Building2 },
  { id: 5, text: "AI resolved query from Priya", time: "2 hours ago", icon: CheckCircle },
];

interface MessagingStatConfig {
  label: string;
  icon: any;
  color: string;
}

const messagingStatConfigs: MessagingStatConfig[] = [
  { label: "Messages Sent", icon: Send, color: "text-primary" },
  { label: "Messages Delivered", icon: Mail, color: "text-success" },
  { label: "Messages Read", icon: Eye, color: "text-info" },
  { label: "Replies Received", icon: Reply, color: "text-chart-5" },
];

const businessTypeLabels: Record<string, string> = {
  real_estate: "real estate business",
  car_dealership: "car dealership business",
  travel_agency: "travel agency business",
  hospital_clinic: "hospital & clinic business",
  institute: "institute business",
  restaurant: "restaurant business",
  service_business: "service business",
  ecommerce: "ecommerce business",
  gym: "gym business",
  other: "your business",
};

function CountUpValue({ end, duration = 1000 }: { end: number; duration?: number }) {
  const { count } = useCountUp(end, duration);
  return <>{count.toLocaleString()}</>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const sub = user?.subscription;
  const [totalLeads, setTotalLeads] = React.useState(0);
  const [totalCampaigns, setTotalCampaigns] = React.useState(0);
  const [totalMessages, setTotalMessages] = React.useState(0);

  const businessLabel = businessTypeLabels[user?.businessType || "other"] || "your business";

  // Usage limit alerts
  const usageAlerts: { message: string }[] = [];
  if (sub) {
    const msgPct = (sub.usage.whatsappMessages / sub.limits.whatsappMessages) * 100;
    const aiPct = (sub.usage.aiReplies / sub.limits.aiReplies) * 100;
    if (msgPct >= 80) usageAlerts.push({ message: `You have used ${Math.round(msgPct)}% of your monthly messages.` });
    if (aiPct >= 80) usageAlerts.push({ message: `Your AI conversation limit is almost reached (${Math.round(aiPct)}% used).` });
  }

  React.useEffect(() => {
    const token = localStorage.getItem("token");
    const headers: HeadersInit = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    };

    const fetchCounts = async () => {
      try {
        const [leadsRes, campaignsRes] = await Promise.all([
          fetch(`${API_URL}/api/leads`, { headers, credentials: "include" }),
          fetch(`${API_URL}/api/campaigns`, { headers, credentials: "include" }),
        ]);

        if (leadsRes.ok) {
          const leadsJson = await leadsRes.json();
          const leadsArr = Array.isArray(leadsJson) ? leadsJson : Array.isArray(leadsJson?.data) ? leadsJson.data : [];
          setTotalLeads(leadsArr.length);
        }

        if (campaignsRes.ok) {
          const campJson = await campaignsRes.json();
          const campArr = Array.isArray(campJson) ? campJson : Array.isArray(campJson?.data) ? campJson.data : [];
          setTotalCampaigns(campArr.length);
          const active = campArr.filter((c: any) => (c.status || "").toLowerCase() === "running").length;
          // approximate total messages as sum of total_contacts across campaigns
          const totalMsgs = campArr.reduce((sum: number, c: any) => sum + (c.total_contacts || 0), 0);
          setTotalMessages(totalMsgs);
          if (sub) {
            // if subscription has precise message usage, prefer it
            try {
              const used = sub.usage?.whatsappMessages;
              if (typeof used === "number" && used >= 0) {
                setTotalMessages(used);
              }
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // silent failure, dashboard falls back to zeros
      }
    };

    fetchCounts();
  }, [sub]);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {user?.name?.split(" ")[0]}</h1>
        <p className="text-muted-foreground">Here's what's happening with your {businessLabel}.</p>
      </motion.div>

      {/* Usage Limit Alerts */}
      {usageAlerts.map((alert, i) => (
        <Alert key={i} className="border-warning/50 bg-warning/5">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <AlertTitle className="text-warning">Usage Warning</AlertTitle>
          <AlertDescription className="text-foreground">{alert.message}</AlertDescription>
        </Alert>
      ))}

      {/* Quick Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {quickStatConfigs.map((cfg, index) => {
          let value = 0;
          if (cfg.label === "Total Messages") value = totalMessages;
          if (cfg.label === "Total Campaigns") value = totalCampaigns;
          if (cfg.label === "Total Leads") value = totalLeads;
          if (cfg.label === "Active Campaigns") value = 0;
          if (cfg.label === "AI Replies") value = sub?.usage?.aiReplies ?? 0;

          return (
            <AnimatedCard key={cfg.label} index={index} className="rounded-lg border bg-card text-card-foreground shadow-brand-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <cfg.icon className={`h-5 w-5 ${cfg.color}`} />
                  <span className="flex items-center text-xs font-medium text-success">
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />{/* simple upward trend indicator */}
                  </span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  <CountUpValue end={value} duration={1200} />
                </p>
                <p className="text-xs text-muted-foreground">{cfg.label}</p>
              </CardContent>
            </AnimatedCard>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ScrollReveal delay={0.1}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-primary" />
                Recent Campaign Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-foreground mb-4">{recentCampaign.name}</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Sent</span>
                  <span className="font-semibold text-foreground">{recentCampaign.sent.toLocaleString()}</span>
                </div>
                <Progress value={(recentCampaign.sent / recentCampaign.sent) * 100} className="h-2" />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Delivered</span>
                  <span className="font-semibold text-foreground">{recentCampaign.delivered.toLocaleString()}</span>
                </div>
                <Progress value={(recentCampaign.delivered / recentCampaign.sent) * 100} className="h-2" />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Replies</span>
                  <span className="font-semibold text-foreground">{recentCampaign.replies.toLocaleString()}</span>
                </div>
                <Progress value={(recentCampaign.replies / recentCampaign.sent) * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-warning" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StaggerContainer staggerDelay={0.15}>
                <div className="space-y-4">
                  {activityFeed.map((activity, index) => (
                    <StaggerItem key={activity.id}>
                      <motion.div
                        className="flex items-start gap-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.5 + index * 0.15 }}
                      >
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            <activity.icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          {index < activityFeed.length - 1 && (
                            <motion.div
                              className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-border"
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.3, delay: 0.7 + index * 0.15 }}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{activity.text}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </motion.div>
                    </StaggerItem>
                  ))}
                </div>
              </StaggerContainer>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-chart-5" />
                AI Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">AI Resolution Rate</span>
                  <span className="text-lg font-bold text-success">
                    <CountUpValue end={68} duration={1000} />%
                  </span>
                </div>
                <Progress value={68} className="h-3" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Avg Response Time</span>
                  <span className="text-lg font-bold text-primary">1.3s</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Faster than 95% of agents</span>
                </div>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold text-foreground">
                      <CountUpValue end={2340} duration={1000} />
                    </p>
                    <p className="text-xs text-muted-foreground">AI Replies Today</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground">
                      <CountUpValue end={156} duration={1000} />
                    </p>
                    <p className="text-xs text-muted-foreground">Escalations</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Messaging Analytics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {messagingStatConfigs.map((cfg, index) => {
          let value = 0;
          if (cfg.label === "Messages Sent") value = totalMessages;
          if (cfg.label === "Messages Delivered") value = totalMessages;
          if (cfg.label === "Messages Read") value = Math.round(totalMessages * 0.7);
          if (cfg.label === "Replies Received") value = Math.round(totalMessages * 0.15);

          return (
            <AnimatedCard key={cfg.label} index={index} delay={0.3} className="rounded-lg border bg-card text-card-foreground shadow-brand-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <cfg.icon className={`h-4 w-4 ${cfg.color}`} />
                  <span className="text-xs text-muted-foreground">{cfg.label}</span>
                </div>
                <p className="text-2xl font-bold text-foreground">
                  <CountUpValue end={value} duration={1200} />
                </p>
              </CardContent>
            </AnimatedCard>
          );
        })}
      </div>

      {/* Charts */}
      <ScrollReveal>
        <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="text-base">Leads & Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip 
                  contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }}
                  animationDuration={200}
                />
                <Bar dataKey="leads" fill="hsl(221 83% 53%)" radius={[4, 4, 0, 0]} animationDuration={1000} animationBegin={300} />
                <Bar dataKey="conversations" fill="hsl(199 89% 48%)" radius={[4, 4, 0, 0]} animationDuration={1000} animationBegin={500} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
