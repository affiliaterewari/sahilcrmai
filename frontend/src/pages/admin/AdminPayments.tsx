import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import {
  DollarSign, TrendingUp, Users, AlertTriangle, RotateCcw,
  CheckCircle2, XCircle, Clock, ArrowDownToLine, Download,
  FileText, Eye, Send, Bell, RefreshCw, Search
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type Payment = {
  id: string;
  user: string;
  plan: string;
  amount: string;
  amountNum: number;
  date: string;
  status: "success" | "failed" | "pending" | "refunded";
  method: string;
  txnId: string;
  billingPeriod: string;
  tax: string;
};

const initialPayments: Payment[] = [
  { id: "INV-001", user: "Sarah Johnson", plan: "Pro", amount: "₹2,999", amountNum: 2999, date: "Mar 1, 2026", status: "success", method: "Razorpay", txnId: "pay_A1b2C3d4E5", billingPeriod: "Mar 2026", tax: "₹540" },
  { id: "INV-002", user: "Raj Mehta", plan: "Starter", amount: "₹999", amountNum: 999, date: "Mar 1, 2026", status: "success", method: "Stripe", txnId: "pi_F6g7H8i9J0", billingPeriod: "Mar 2026", tax: "₹180" },
  { id: "INV-003", user: "Mike Chen", plan: "Pro", amount: "₹2,999", amountNum: 2999, date: "Feb 28, 2026", status: "failed", method: "Stripe", txnId: "pi_K1l2M3n4O5", billingPeriod: "Feb 2026", tax: "₹540" },
  { id: "INV-004", user: "Anita Desai", plan: "Agency", amount: "₹7,999", amountNum: 7999, date: "Feb 28, 2026", status: "success", method: "Razorpay", txnId: "pay_P6q7R8s9T0", billingPeriod: "Feb 2026", tax: "₹1,440" },
  { id: "INV-005", user: "Lisa Wang", plan: "Starter", amount: "₹999", amountNum: 999, date: "Feb 25, 2026", status: "refunded", method: "Stripe", txnId: "pi_U1v2W3x4Y5", billingPeriod: "Feb 2026", tax: "₹180" },
  { id: "INV-006", user: "Priya Sharma", plan: "Pro", amount: "₹2,999", amountNum: 2999, date: "Feb 20, 2026", status: "success", method: "Razorpay", txnId: "pay_Z6a7B8c9D0", billingPeriod: "Feb 2026", tax: "₹540" },
  { id: "INV-007", user: "John Smith", plan: "Starter", amount: "₹999", amountNum: 999, date: "Feb 18, 2026", status: "pending", method: "Stripe", txnId: "pi_E1f2G3h4I5", billingPeriod: "Feb 2026", tax: "₹180" },
  { id: "INV-008", user: "Deepak Patel", plan: "Agency", amount: "₹7,999", amountNum: 7999, date: "Feb 15, 2026", status: "success", method: "Razorpay", txnId: "pay_J6k7L8m9N0", billingPeriod: "Feb 2026", tax: "₹1,440" },
  { id: "INV-009", user: "Emma Wilson", plan: "Pro", amount: "₹2,999", amountNum: 2999, date: "Feb 10, 2026", status: "refunded", method: "Stripe", txnId: "pi_O1p2Q3r4S5", billingPeriod: "Feb 2026", tax: "₹540" },
  { id: "INV-010", user: "Vikram Singh", plan: "Pro", amount: "₹2,999", amountNum: 2999, date: "Feb 5, 2026", status: "success", method: "Razorpay", txnId: "pay_T6u7V8w9X0", billingPeriod: "Feb 2026", tax: "₹540" },
];

const revenueData = [
  { month: "Oct", revenue: 42000 },
  { month: "Nov", revenue: 55000 },
  { month: "Dec", revenue: 60000 },
  { month: "Jan", revenue: 60000 },
  { month: "Feb", revenue: 80000 },
  { month: "Mar", revenue: 108000 },
  { month: "Apr", revenue: 130000 },
];

const methodData = [
  { name: "Razorpay", value: 70, color: "hsl(221, 83%, 53%)" },
  { name: "Stripe", value: 30, color: "hsl(142, 76%, 36%)" },
];

const planDistribution = [
  { name: "Starter", users: 18, color: "hsl(38, 92%, 50%)" },
  { name: "Pro", users: 12, color: "hsl(221, 83%, 53%)" },
  { name: "Agency", users: 8, color: "hsl(142, 76%, 36%)" },
  { name: "Enterprise", users: 4, color: "hsl(262, 83%, 58%)" },
];

const statusConfig = {
  success: { label: "Success", icon: CheckCircle2, className: "bg-success/10 text-success" },
  failed: { label: "Failed", icon: XCircle, className: "bg-destructive/10 text-destructive" },
  pending: { label: "Pending", icon: Clock, className: "bg-warning/10 text-warning" },
  refunded: { label: "Refunded", icon: RotateCcw, className: "bg-[hsl(262,83%,58%)]/10 text-[hsl(262,83%,58%)]" },
};

const chartConfig = {
  revenue: { label: "Revenue", color: "hsl(var(--chart-1))" },
};

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [viewPayment, setViewPayment] = useState<Payment | null>(null);
  const [refundPayment, setRefundPayment] = useState<Payment | null>(null);
  const [refundReason, setRefundReason] = useState("");

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (search && !p.user.toLowerCase().includes(search.toLowerCase()) && !p.id.toLowerCase().includes(search.toLowerCase())) return false;
      if (planFilter !== "all" && p.plan !== planFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      return true;
    });
  }, [payments, search, planFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: "₹4,28,400",
    monthly: "₹1,08,000",
    active: 42,
    failed: payments.filter(p => p.status === "failed").length,
    refunded: payments.filter(p => p.status === "refunded").length,
    mrr: "₹1,08,000",
    arr: "₹12,96,000",
  }), [payments]);

  const handleRefund = () => {
    if (!refundPayment) return;
    setPayments(prev => prev.map(p => p.id === refundPayment.id ? { ...p, status: "refunded" as const } : p));
    toast.success(`Refund processed for ${refundPayment.id}`);
    setRefundPayment(null);
    setRefundReason("");
  };

  const handleRetry = (p: Payment) => {
    setPayments(prev => prev.map(x => x.id === p.id ? { ...x, status: "pending" as const } : x));
    toast.success(`Retry initiated for ${p.id}`);
    setTimeout(() => {
      setPayments(prev => prev.map(x => x.id === p.id ? { ...x, status: "success" as const } : x));
      toast.success(`Payment ${p.id} succeeded`);
    }, 2000);
  };

  const handleExport = (type: string) => {
    toast.success(`Exporting payments as ${type}...`);
    setTimeout(() => toast.success(`${type} file downloaded successfully`), 1000);
  };

  const handleDownloadInvoice = (p: Payment) => {
    toast.success(`Downloading invoice ${p.id}...`);
    setTimeout(() => toast.success(`Invoice ${p.id}.pdf downloaded`), 800);
  };

  const statCards = [
    { label: "Total Revenue", value: stats.total, icon: DollarSign, color: "text-primary" },
    { label: "Monthly Revenue", value: stats.monthly, icon: TrendingUp, color: "text-success" },
    { label: "Active Subscriptions", value: stats.active, icon: Users, color: "text-info" },
    { label: "Failed Payments", value: stats.failed, icon: AlertTriangle, color: "text-destructive" },
    { label: "Refunds", value: stats.refunded, icon: RotateCcw, color: "text-[hsl(262,83%,58%)]" },
    { label: "MRR", value: stats.mrr, icon: TrendingUp, color: "text-primary" },
    { label: "ARR", value: stats.arr, icon: DollarSign, color: "text-success" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Payments & Revenue</h1>
        <p className="text-muted-foreground">Financial overview and payment management.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="shadow-brand-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className={cn("h-4 w-4", s.color)} />
                <p className="text-xs text-muted-foreground truncate">{s.label}</p>
              </div>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Trend */}
        <Card className="shadow-brand-sm lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px] w-full">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(v) => `₹${v / 1000}k`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card className="shadow-brand-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Payment Methods</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-[160px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={methodData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                    {methodData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 mt-2">
              {methodData.map(m => (
                <div key={m.name} className="flex items-center gap-1.5 text-xs">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                  <span className="text-muted-foreground">{m.name} ({m.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Plan Distribution */}
        <Card className="shadow-brand-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Users by Plan</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-[160px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={planDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="users" label={({ name, users }) => `${name} (${users})`}>
                    {planDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {planDistribution.map(p => (
                <div key={p.name} className="flex items-center gap-1.5 text-xs">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-muted-foreground">{p.name} ({p.users})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters + Export */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap items-start sm:items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search user or invoice..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Plans" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plans</SelectItem>
            <SelectItem value="Starter">Starter</SelectItem>
            <SelectItem value="Pro">Pro</SelectItem>
            <SelectItem value="Agency">Agency</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn("w-[160px] justify-start text-left text-sm", !dateFrom && "text-muted-foreground")}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateFrom ? format(dateFrom, "MMM d") : "From date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn("w-[160px] justify-start text-left text-sm", !dateTo && "text-muted-foreground")}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateTo ? format(dateTo, "MMM d") : "To date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={dateTo} onSelect={setDateTo} className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" /> Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => handleExport("CSV")}>
              <FileText className="h-4 w-4 mr-2" /> Export CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("Excel")}>
              <FileText className="h-4 w-4 mr-2" /> Export Excel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Payments Table */}
      <Card className="shadow-brand-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="hidden md:table-cell">Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const sc = statusConfig[p.status];
                const StatusIcon = sc.icon;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium text-foreground">{p.id}</TableCell>
                    <TableCell>{p.user}</TableCell>
                    <TableCell><Badge variant="secondary">{p.plan}</Badge></TableCell>
                    <TableCell className="font-medium text-foreground">{p.amount}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{p.date}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{p.method}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("gap-1", sc.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {sc.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">Actions</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setViewPayment(p)}>
                            <Eye className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownloadInvoice(p)}>
                            <ArrowDownToLine className="h-4 w-4 mr-2" /> Download Invoice
                          </DropdownMenuItem>
                          {p.status === "success" && (
                            <DropdownMenuItem onClick={() => { setRefundPayment(p); setRefundReason(""); }}>
                              <RotateCcw className="h-4 w-4 mr-2" /> Refund
                            </DropdownMenuItem>
                          )}
                          {p.status === "failed" && (
                            <>
                              <DropdownMenuItem onClick={() => handleRetry(p)}>
                                <RefreshCw className="h-4 w-4 mr-2" /> Retry Payment
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toast.success(`Payment link sent to ${p.user}`)}>
                                <Send className="h-4 w-4 mr-2" /> Send Payment Link
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toast.success(`Notification sent to ${p.user}`)}>
                                <Bell className="h-4 w-4 mr-2" /> Notify User
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">No payments found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Payment Modal */}
      <Dialog open={!!viewPayment} onOpenChange={(o) => !o && setViewPayment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
            <DialogDescription>Invoice and transaction information.</DialogDescription>
          </DialogHeader>
          {viewPayment && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ["Invoice ID", viewPayment.id],
                ["User Name", viewPayment.user],
                ["Plan", viewPayment.plan],
                ["Billing Period", viewPayment.billingPeriod],
                ["Payment Method", viewPayment.method],
                ["Transaction ID", viewPayment.txnId],
                ["Tax", viewPayment.tax],
                ["Total Amount", viewPayment.amount],
                ["Status", statusConfig[viewPayment.status].label],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-muted-foreground text-xs">{label}</p>
                  <p className="font-medium text-foreground">{value}</p>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => viewPayment && handleDownloadInvoice(viewPayment)}>
              <ArrowDownToLine className="h-4 w-4 mr-1" /> Download Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Modal */}
      <AlertDialog open={!!refundPayment} onOpenChange={(o) => !o && setRefundPayment(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Refund</AlertDialogTitle>
            <AlertDialogDescription>
              Refund {refundPayment?.amount} for invoice {refundPayment?.id} to {refundPayment?.user}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-sm">Amount</Label>
              <Input value={refundPayment?.amount || ""} disabled />
            </div>
            <div>
              <Label className="text-sm">Refund Reason</Label>
              <Textarea placeholder="Enter reason for refund..." value={refundReason} onChange={e => setRefundReason(e.target.value)} />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRefund}>Confirm Refund</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
