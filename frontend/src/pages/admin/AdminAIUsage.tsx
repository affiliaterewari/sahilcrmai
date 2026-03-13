import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Bot, MessageSquare, Users, TrendingUp, ArrowUpRight, DollarSign, Clock, CheckCircle, AlertTriangle, Download, CalendarIcon, Instagram, Facebook } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, ComposedChart, Legend } from "recharts";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { DateRange } from "react-day-picker";

// --- Mock Data ---
const dailyData7 = [
  { day: "Mon", replies: 1240, conversations: 420 },
  { day: "Tue", replies: 1580, conversations: 510 },
  { day: "Wed", replies: 1320, conversations: 440 },
  { day: "Thu", replies: 1890, conversations: 620 },
  { day: "Fri", replies: 2100, conversations: 700 },
  { day: "Sat", replies: 980, conversations: 320 },
  { day: "Sun", replies: 760, conversations: 250 },
];
const dailyData30 = [
  { day: "W1", replies: 8200, conversations: 2700 },
  { day: "W2", replies: 9400, conversations: 3100 },
  { day: "W3", replies: 11200, conversations: 3700 },
  { day: "W4", replies: 10800, conversations: 3500 },
];
const dailyData90 = [
  { day: "Jan", replies: 28000, conversations: 9200 },
  { day: "Feb", replies: 32000, conversations: 10500 },
  { day: "Mar", replies: 38000, conversations: 12800 },
];

const costTrend = [
  { month: "Oct", cost: 320 },
  { month: "Nov", cost: 410 },
  { month: "Dec", cost: 380 },
  { month: "Jan", cost: 480 },
  { month: "Feb", cost: 520 },
  { month: "Mar", cost: 580 },
];

const topUsers = [
  { name: "Raj Mehta", email: "raj@realty.com", replies: 2450, conversations: 540, plan: "Pro", limit: 5000 },
  { name: "Sarah Johnson", email: "sarah@skyline.com", replies: 1890, conversations: 420, plan: "Agency", limit: 10000 },
  { name: "Anita Desai", email: "anita@homes.com", replies: 1340, conversations: 310, plan: "Pro", limit: 5000 },
  { name: "Vikram Singh", email: "vikram@prop.com", replies: 980, conversations: 210, plan: "Starter", limit: 1000 },
  { name: "Priya Sharma", email: "priya@build.com", replies: 870, conversations: 190, plan: "Pro", limit: 5000 },
];

const planUsage = [
  { plan: "Starter", replies: 8400 },
  { plan: "Pro", replies: 24600 },
  { plan: "Agency", replies: 15520 },
];

const topQuestions = [
  { q: "Price kya hai?", count: 1240 },
  { q: "Location kya hai?", count: 920 },
  { q: "Site visit kaise book kare?", count: 850 },
  { q: "EMI options available hain?", count: 780 },
  { q: "Possession date kab hai?", count: 620 },
];

const channelData = [
  { name: "WhatsApp", value: 7200 },
  { name: "Instagram", value: 3400 },
  { name: "Facebook", value: 2240 },
];
const CHANNEL_COLORS = ["hsl(142 76% 36%)", "hsl(330 80% 55%)", "hsl(221 83% 53%)"];

const stats = [
  { label: "Total AI Replies", value: "48,520", change: "+22%", icon: MessageSquare },
  { label: "AI Conversations", value: "12,840", change: "+19%", icon: TrendingUp },
  { label: "Active AI Users", value: "342", change: "+15%", icon: Users },
  { label: "AI Resolution Rate", value: "79.6%", change: "+3.2%", icon: CheckCircle },
  { label: "Avg Response Time", value: "1.8s", change: "-12%", icon: Clock },
  { label: "Estimated AI Cost", value: "$580", change: "+9%", icon: DollarSign },
];

type Period = "today" | "7days" | "30days" | "90days" | "custom";

export default function AdminAIUsage() {
  const [period, setPeriod] = useState<Period>("7days");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const chartData = period === "90days" ? dailyData90 : period === "30days" ? dailyData30 : dailyData7;

  const handleExport = (fmt: string) => {
    toast.success(`AI Usage report exported as ${fmt}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Usage Analytics</h1>
          <p className="text-muted-foreground">Monitor AI agent usage across the platform.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {([["today", "Today"], ["7days", "7 Days"], ["30days", "30 Days"], ["90days", "3 Months"]] as [Period, string][]).map(([key, label]) => (
            <Button key={key} variant={period === key ? "default" : "outline"} size="sm" onClick={() => setPeriod(key)}>
              {label}
            </Button>
          ))}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={period === "custom" ? "default" : "outline"} size="sm">
                <CalendarIcon className="h-4 w-4 mr-1" />
                {period === "custom" && dateRange?.from
                  ? `${format(dateRange.from, "MMM d")}${dateRange.to ? ` - ${format(dateRange.to, "MMM d")}` : ""}`
                  : "Custom"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={(r) => { setDateRange(r); setPeriod("custom"); }}
                numberOfMonths={1}
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" />Export</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("CSV")}>CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("Excel")}>Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("PDF")}>PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="shadow-brand-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <s.icon className="h-4 w-4 text-primary" />
                <span className="flex items-center text-xs font-medium text-success">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />{s.change}
                </span>
              </div>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Row: Combined Chart + Cost Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="shadow-brand-sm lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Daily AI Replies & Conversations</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="day" tick={{ fill: 'hsl(215 16% 47%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Legend />
                <Bar dataKey="replies" name="AI Replies" fill="hsl(221 83% 53%)" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="conversations" name="Conversations" stroke="hsl(142 76% 36%)" strokeWidth={2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">AI Cost Tracking</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-bold text-foreground">$580</p>
              <p className="text-xs text-muted-foreground">This Month</p>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">OpenAI</span>
              <span className="font-medium text-foreground">$420 (72%)</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Other Providers</span>
              <span className="font-medium text-foreground">$160 (28%)</span>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={costTrend}>
                <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Line type="monotone" dataKey="cost" stroke="hsl(38 92% 50%)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row: Escalation + Plan Usage + Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Escalation */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Escalation Metrics</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" /><span className="text-sm text-muted-foreground">AI Resolved</span></div>
              <span className="font-bold text-foreground">8,200</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-warning" /><span className="text-sm text-muted-foreground">Human Escalations</span></div>
              <span className="font-bold text-foreground">2,100</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-destructive" /><span className="text-sm text-muted-foreground">Escalation Rate</span></div>
              <span className="font-bold text-foreground">20.4%</span>
            </div>
            <Progress value={20.4} className="h-2" />
          </CardContent>
        </Card>

        {/* AI Usage by Plan */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">AI Usage by Plan</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={planUsage} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" tick={{ fill: 'hsl(215 16% 47%)', fontSize: 11 }} />
                <YAxis dataKey="plan" type="category" tick={{ fill: 'hsl(215 16% 47%)', fontSize: 12 }} width={60} />
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
                <Bar dataKey="replies" name="AI Replies" fill="hsl(221 83% 53%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Channel Breakdown */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Channel Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={channelData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {channelData.map((_, i) => <Cell key={i} fill={CHANNEL_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {channelData.map((c, i) => (
                <div key={c.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2 w-2 rounded-full" style={{ background: CHANNEL_COLORS[i] }} />
                  {c.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row: Top Users + Top Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="shadow-brand-sm lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Top AI Users</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-2 pr-3 font-medium">#</th>
                    <th className="pb-2 pr-3 font-medium">User</th>
                    <th className="pb-2 pr-3 font-medium">Plan</th>
                    <th className="pb-2 pr-3 font-medium text-right">Replies</th>
                    <th className="pb-2 pr-3 font-medium text-right">Convos</th>
                    <th className="pb-2 font-medium min-w-[120px]">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  {topUsers.map((u, i) => (
                    <tr key={u.email} className="border-b last:border-0">
                      <td className="py-2.5 pr-3 font-bold text-muted-foreground">{i + 1}</td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-xs shrink-0">{u.name.charAt(0)}</div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{u.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3"><Badge variant="outline">{u.plan}</Badge></td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-foreground">{u.replies.toLocaleString()}</td>
                      <td className="py-2.5 pr-3 text-right text-foreground">{u.conversations}</td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <Progress value={(u.replies / u.limit) * 100} className="h-1.5 flex-1" />
                          <span className="text-xs text-muted-foreground whitespace-nowrap">{u.replies}/{u.limit}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Top Questions Asked</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {topQuestions.map((q, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-xs font-bold text-muted-foreground mt-0.5 w-5">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{q.q}</p>
                  <p className="text-xs text-muted-foreground">{q.count.toLocaleString()} times</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
