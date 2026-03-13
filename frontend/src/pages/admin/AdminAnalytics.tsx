import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { 
  Users, Target, MessageSquare, TrendingUp, ArrowUpRight, CalendarIcon,
  Download, Bot, Map, Smartphone, Monitor, Building2, Globe
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area 
} from "recharts";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "@/hooks/use-toast";

// Mock Data
const revenueGrowthData = [
  { month: "Jan", revenue: 60000 }, { month: "Feb", revenue: 80000 }, { month: "Mar", revenue: 108000 },
  { month: "Apr", revenue: 130000 }, { month: "May", revenue: 145000 }, { month: "Jun", revenue: 162000 },
];

const revenueByPlanData = [
  { plan: "Starter", revenue: 30000 }, { plan: "Pro", revenue: 50000 }, { plan: "Enterprise", revenue: 28000 },
];

const userGrowthData = [
  { month: "Jan", newUsers: 45, activeUsers: 120 }, { month: "Feb", newUsers: 65, activeUsers: 185 },
  { month: "Mar", newUsers: 75, activeUsers: 260 }, { month: "Apr", newUsers: 85, activeUsers: 345 },
  { month: "May", newUsers: 113, activeUsers: 458 }, { month: "Jun", newUsers: 122, activeUsers: 580 },
];

const aiUsageTrendData = [
  { month: "Jan", conversations: 1200, messages: 15000 }, { month: "Feb", conversations: 1800, messages: 22000 },
  { month: "Mar", conversations: 2400, messages: 31000 }, { month: "Apr", conversations: 3100, messages: 42000 },
  { month: "May", conversations: 3800, messages: 48000 }, { month: "Jun", conversations: 4200, messages: 58000 },
];

const leadTrendData = [
  { month: "Jan", generated: 890, converted: 178 }, { month: "Feb", generated: 1240, converted: 248 },
  { month: "Mar", generated: 1780, converted: 356 }, { month: "Apr", generated: 2350, converted: 470 },
  { month: "May", generated: 3100, converted: 620 }, { month: "Jun", converted: 840, generated: 4200 },
];

const integrationData = [
  { name: "WhatsApp", users: 420, fill: "hsl(var(--success))" },
  { name: "Instagram", users: 280, fill: "hsl(var(--primary))" },
  { name: "Facebook", users: 160, fill: "hsl(var(--info))" },
];

const deviceData = [
  { name: "Mobile", users: 348, fill: "hsl(var(--primary))" },
  { name: "Desktop", users: 232, fill: "hsl(var(--success))" },
];

const businessTypeData = [
  { name: "Real Estate", value: 45, fill: "hsl(var(--primary))" },
  { name: "Car Dealership", value: 30, fill: "hsl(var(--success))" },
  { name: "Travel Agency", value: 15, fill: "hsl(var(--warning))" },
  { name: "Others", value: 10, fill: "hsl(var(--muted))" },
];

const geographicData = [
  { country: "India", users: 420 }, { country: "USA", users: 60 },
  { country: "UAE", users: 40 }, { country: "UK", users: 20 },
];

const topAIAgents = [
  { name: "Real Estate Bot", messages: 15420, leads: 2180, conversion: "14.1%" },
  { name: "Car Sales Bot", messages: 12300, leads: 1890, conversion: "15.4%" },
  { name: "Travel Assistant", messages: 8950, leads: 1250, conversion: "14.0%" },
];

const stats = [
  { label: "Total Users", value: "580", change: "+28%", icon: Users },
  { label: "Active Users (30d)", value: "412", change: "+15%", icon: Users },
  { label: "Total Leads Generated", value: "14,560", change: "+34%", icon: Target },
  { label: "Total AI Conversations", value: "48,520", change: "+22%", icon: MessageSquare },
  { label: "Revenue Growth", value: "162%", change: "+24%", icon: TrendingUp },
  { label: "Conversion Rate", value: "20.0%", change: "+2.1%", icon: Target },
];

export default function AdminAnalytics() {
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [customDate, setCustomDate] = useState<Date>();

  const handleExport = (format: string) => {
    toast({
      title: "Export Started",
      description: `Analytics report is being exported as ${format}`,
    });
  };

  const handleDateFilter = (range: string) => {
    setDateRange(range);
    toast({
      title: "Filter Applied",
      description: `Analytics updated for ${range}`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Analytics</h1>
          <p className="text-muted-foreground">Comprehensive platform insights and performance metrics.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Date Filter */}
          <div className="flex gap-2">
            {["Last 7 Days", "Last 30 Days", "Last 90 Days"].map((range) => (
              <Button
                key={range}
                variant={dateRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => handleDateFilter(range)}
              >
                {range}
              </Button>
            ))}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  Custom
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={customDate}
                  onSelect={setCustomDate}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
          
          {/* Export Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport("CSV")}>Export CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("PDF")}>Export PDF</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("Excel")}>Download Report</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="shadow-brand-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <s.icon className="h-5 w-5 text-primary" />
                <span className="flex items-center text-xs font-medium text-success">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />{s.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Revenue Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenueGrowthData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--success))" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base">Revenue by Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueByPlanData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="plan" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* User & AI Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Growth Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Area type="monotone" dataKey="newUsers" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" />
                <Area type="monotone" dataKey="activeUsers" stackId="1" stroke="hsl(var(--success))" fill="hsl(var(--success) / 0.15)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Usage Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={aiUsageTrendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Line type="monotone" dataKey="conversations" stroke="hsl(var(--primary))" strokeWidth={2} />
                <Line type="monotone" dataKey="messages" stroke="hsl(var(--success))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Lead Analytics */}
      <Card className="shadow-brand-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-5 w-5" />
            Lead Generation Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={leadTrendData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)' }} />
              <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
              <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
              <Bar dataKey="generated" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="converted" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Integration & Device Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Integration Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={integrationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, users }) => `${name}: ${users}`}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="users"
                >
                  {integrationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Device Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, users }) => `${name}: ${users}`}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="users"
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Business Types
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={businessTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {businessTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Geographic & Top AI Agents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Geographic Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={geographicData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis dataKey="country" type="category" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Bar dataKey="users" fill="hsl(var(--info))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Top Performing AI Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topAIAgents.map((agent, index) => (
                <div key={agent.name} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-bold text-primary">#{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{agent.name}</p>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>{agent.messages.toLocaleString()} msgs</span>
                        <span>{agent.leads} leads</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    {agent.conversion} conversion
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}