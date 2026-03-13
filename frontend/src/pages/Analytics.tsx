import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { 
  CalendarIcon, TrendingDown, Bot, Clock, Users, MessageSquare, 
  CheckCircle, AlertCircle, HelpCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/useCountUp";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { AnimatedCard } from "@/components/animations/AnimatedCard";

const timeFilters = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "3m", label: "Last 3 Months" },
  { value: "custom", label: "Custom Range" },
];

const leadSourceData = [
  { name: "WhatsApp", value: 420 },
  { name: "Instagram", value: 280 },
  { name: "Facebook", value: 190 },
  { name: "Website", value: 340 },
  { name: "Referral", value: 120 },
];

const revenueData = [
  { month: "Jan", value: 12000 }, { month: "Feb", value: 15000 }, { month: "Mar", value: 18000 },
  { month: "Apr", value: 22000 }, { month: "May", value: 28000 }, { month: "Jun", value: 32000 },
];

const campaignTrendsData = [
  { date: "Week 1", delivered: 1200, read: 950, replies: 180 },
  { date: "Week 2", delivered: 1450, read: 1100, replies: 220 },
  { date: "Week 3", delivered: 1100, read: 850, replies: 160 },
  { date: "Week 4", delivered: 1650, read: 1300, replies: 280 },
];

const topAIQuestions = [
  { question: "What is the price of the property?", count: 234 },
  { question: "Is EMI available?", count: 189 },
  { question: "When can I visit the site?", count: 156 },
  { question: "What is the carpet area?", count: 134 },
  { question: "Are there any offers?", count: 98 },
];

const unansweredQuestions = [
  { question: "Can I get a virtual tour?", count: 23 },
  { question: "What about vastu compliance?", count: 18 },
  { question: "Is swimming pool included?", count: 12 },
];

const COLORS = ["hsl(221 83% 53%)", "hsl(262 83% 58%)", "hsl(199 89% 48%)", "hsl(142 76% 36%)", "hsl(38 92% 50%)"];

function CountUpValue({ end, duration = 1000, suffix = "" }: { end: number; duration?: number; suffix?: string }) {
  const { count } = useCountUp(end, duration);
  return <>{count.toLocaleString()}{suffix}</>;
}

export default function Analytics() {
  const [timeFilter, setTimeFilter] = useState("30d");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  return (
    <div className="space-y-6">
      <motion.div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Track your business performance.</p>
        </div>
        
        {/* Time Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              {timeFilters.map((filter) => (
                <SelectItem key={filter.value} value={filter.value}>
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {timeFilter === "custom" && (
            <motion.div 
              className="flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className={cn("w-[130px] justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PP") : "Start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className={cn("w-[130px] justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PP") : "End date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                </PopoverContent>
              </Popover>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Conversion Rate", value: 18, suffix: ".4%", icon: TrendingDown, color: "text-success" },
          { label: "Avg Response Time", value: 2, suffix: ".3 min", icon: Clock, color: "text-primary" },
          { label: "Total Revenue", rawDisplay: "₹4.2 Cr", icon: Users, color: "text-chart-5" },
          { label: "Active Deals", value: 34, suffix: "", icon: MessageSquare, color: "text-info" },
        ].map((s, index) => (
          <AnimatedCard key={s.label} index={index} className="rounded-lg border bg-card text-card-foreground shadow-brand-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold text-foreground">
                {s.rawDisplay ? s.rawDisplay : <><CountUpValue end={s.value!} duration={1000} />{s.suffix}</>}
              </p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </AnimatedCard>
        ))}
      </div>

      {/* Campaign Performance Trends & Lead Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScrollReveal>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-base">Campaign Engagement Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={campaignTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(215 16% 47%)' }} />
                  <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                  <Tooltip 
                    contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }}
                    animationDuration={200}
                  />
                  <Line type="monotone" dataKey="delivered" stroke="hsl(221 83% 53%)" strokeWidth={2} name="Delivered" animationDuration={1500} animationBegin={300} />
                  <Line type="monotone" dataKey="read" stroke="hsl(142 76% 36%)" strokeWidth={2} name="Read" animationDuration={1500} animationBegin={500} />
                  <Line type="monotone" dataKey="replies" stroke="hsl(262 83% 58%)" strokeWidth={2} name="Replies" animationDuration={1500} animationBegin={700} />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-4 justify-center mt-4">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Delivered
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-success" /> Read
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: "hsl(262 83% 58%)" }} /> Replies
                </span>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300">
            <CardHeader><CardTitle className="text-base">Lead Sources</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie 
                    data={leadSourceData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={60} 
                    outerRadius={100} 
                    paddingAngle={4} 
                    dataKey="value"
                    animationDuration={1000}
                    animationBegin={400}
                  >
                    {leadSourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip animationDuration={200} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 justify-center mt-2">
                {leadSourceData.map((d, i) => (
                  <span key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
                    {d.name}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Revenue Trend */}
      <ScrollReveal>
        <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="text-base">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(215 16% 47%)' }} />
                <YAxis tick={{ fill: 'hsl(215 16% 47%)' }} />
                <Tooltip 
                  contentStyle={{ background: 'hsl(0 0% 100%)', border: '1px solid hsl(214 32% 91%)' }}
                  animationDuration={200}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(142 76% 36%)" 
                  strokeWidth={2} 
                  dot={false} 
                  animationDuration={1500}
                  animationBegin={400}
                  name="Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* AI Performance Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ScrollReveal>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 lg:col-span-1 h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-chart-5" />
                AI Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-success/10 border-success/20">
                  <CardContent className="p-3 text-center">
                    <CheckCircle className="h-5 w-5 text-success mx-auto mb-1" />
                    <p className="text-xl font-bold text-foreground">
                      <CountUpValue end={820} duration={1000} />
                    </p>
                    <p className="text-xs text-muted-foreground">AI Resolved</p>
                  </CardContent>
                </Card>
                <Card className="bg-warning/10 border-warning/20">
                  <CardContent className="p-3 text-center">
                    <AlertCircle className="h-5 w-5 text-warning mx-auto mb-1" />
                    <p className="text-xl font-bold text-foreground">
                      <CountUpValue end={380} duration={1000} />
                    </p>
                    <p className="text-xs text-muted-foreground">Escalations</p>
                  </CardContent>
                </Card>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Resolution Rate</span>
                  <span className="text-lg font-bold text-success">
                    <CountUpValue end={68} duration={1000} />%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-primary" />
                Top AI Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topAIQuestions.map((q, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center justify-between"
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <span className="text-sm text-foreground truncate flex-1 mr-2">{q.question}</span>
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                      {q.count}
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300 h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                Unanswered Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {unansweredQuestions.map((q, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center justify-between"
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <span className="text-sm text-foreground truncate flex-1 mr-2">{q.question}</span>
                    <span className="text-xs font-medium text-destructive bg-destructive/10 px-2 py-1 rounded">
                      {q.count}
                    </span>
                  </motion.div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Train your AI to answer these questions
              </p>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Response Time Analysis */}
      <ScrollReveal>
        <Card className="shadow-brand-sm hover:shadow-brand-md transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Response Time Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Average Response Time", value: "2.3 min", icon: Clock, color: "text-primary" },
                { label: "Agent Response Time", value: "4.5 min", icon: Users, color: "text-info" },
                { label: "AI Response Time", value: "1.3 sec", icon: Bot, color: "text-success" },
              ].map((item, index) => (
                <AnimatedCard key={item.label} index={index} delay={0.2} className="rounded-lg border bg-muted/50">
                  <CardContent className="p-4 text-center">
                    <item.icon className={`h-6 w-6 ${item.color} mx-auto mb-2`} />
                    <p className="text-2xl font-bold text-foreground">{item.value}</p>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                  </CardContent>
                </AnimatedCard>
              ))}
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
