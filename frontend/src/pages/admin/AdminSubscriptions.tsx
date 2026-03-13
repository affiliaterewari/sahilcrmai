import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { CreditCard, Users, XCircle, Clock, Search, MoreHorizontal, Eye } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type SubStatus = "active" | "trial" | "cancelled" | "expired";

interface Subscription {
  id: number;
  userName: string;
  email: string;
  plan: string;
  status: SubStatus;
  billingCycle: string;
  nextBilling: string;
  amount: string;
}

const mockSubs: Subscription[] = [
  { id: 1, userName: "Raj Mehta", email: "raj@email.com", plan: "Pro", status: "active", billingCycle: "Monthly", nextBilling: "2026-04-09", amount: "₹2,999" },
  { id: 2, userName: "Priya Patel", email: "priya@email.com", plan: "Enterprise", status: "active", billingCycle: "Yearly", nextBilling: "2027-01-15", amount: "₹29,999" },
  { id: 3, userName: "Amit Kumar", email: "amit@email.com", plan: "Starter", status: "trial", billingCycle: "Monthly", nextBilling: "2026-03-22", amount: "₹999" },
  { id: 4, userName: "Sunita Rao", email: "sunita@email.com", plan: "Pro", status: "cancelled", billingCycle: "Monthly", nextBilling: "-", amount: "₹2,999" },
  { id: 5, userName: "Deepak Verma", email: "deepak@email.com", plan: "Starter", status: "expired", billingCycle: "Monthly", nextBilling: "-", amount: "₹999" },
  { id: 6, userName: "Kavita Joshi", email: "kavita@email.com", plan: "Pro", status: "active", billingCycle: "Monthly", nextBilling: "2026-04-05", amount: "₹2,999" },
  { id: 7, userName: "Arjun Reddy", email: "arjun@email.com", plan: "Enterprise", status: "active", billingCycle: "Yearly", nextBilling: "2026-12-01", amount: "₹29,999" },
  { id: 8, userName: "Neha Gupta", email: "neha@email.com", plan: "Starter", status: "trial", billingCycle: "Monthly", nextBilling: "2026-03-25", amount: "₹999" },
];

const statusColors: Record<SubStatus, string> = {
  active: "bg-success/10 text-success border-success/20",
  trial: "bg-info/10 text-info border-info/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  expired: "bg-muted text-muted-foreground",
};

export default function AdminSubscriptions() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [viewSub, setViewSub] = useState<Subscription | null>(null);

  const filtered = mockSubs.filter((s) => {
    const matchSearch = s.userName.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    active: mockSubs.filter((s) => s.status === "active").length,
    trial: mockSubs.filter((s) => s.status === "trial").length,
    cancelled: mockSubs.filter((s) => s.status === "cancelled").length,
    expired: mockSubs.filter((s) => s.status === "expired").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Subscriptions</h1>
        <p className="text-muted-foreground">Manage user subscriptions and billing</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><CreditCard className="h-8 w-8 text-success" /><div><p className="text-2xl font-bold">{stats.active}</p><p className="text-xs text-muted-foreground">Active</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Clock className="h-8 w-8 text-info" /><div><p className="text-2xl font-bold">{stats.trial}</p><p className="text-xs text-muted-foreground">Trial</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><XCircle className="h-8 w-8 text-destructive" /><div><p className="text-2xl font-bold">{stats.cancelled}</p><p className="text-xs text-muted-foreground">Cancelled</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><Users className="h-8 w-8 text-muted-foreground" /><div><p className="text-2xl font-bold">{stats.expired}</p><p className="text-xs text-muted-foreground">Expired</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search subscriptions..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Billing</TableHead>
                  <TableHead className="hidden lg:table-cell">Next Billing</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.userName}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{sub.email}</TableCell>
                    <TableCell><Badge variant="outline">{sub.plan}</Badge></TableCell>
                    <TableCell><Badge variant="outline" className={statusColors[sub.status]}>{sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}</Badge></TableCell>
                    <TableCell className="hidden lg:table-cell">{sub.billingCycle}</TableCell>
                    <TableCell className="hidden lg:table-cell">{sub.nextBilling}</TableCell>
                    <TableCell className="font-medium">{sub.amount}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setViewSub(sub)}><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast({ title: "Plan Change", description: "Plan change dialog would open here." })}>Change Plan</DropdownMenuItem>
                          {sub.status === "active" && <DropdownMenuItem className="text-destructive" onClick={() => setCancelId(sub.id)}>Cancel</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View Subscription */}
      <Sheet open={!!viewSub} onOpenChange={() => setViewSub(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{viewSub?.userName}</SheetTitle>
            <SheetDescription>Subscription details</SheetDescription>
          </SheetHeader>
          {viewSub && (
            <div className="mt-6 space-y-3">
              <div><Label className="text-muted-foreground text-xs">Email</Label><p className="text-sm font-medium">{viewSub.email}</p></div>
              <div><Label className="text-muted-foreground text-xs">Plan</Label><p className="text-sm font-medium">{viewSub.plan}</p></div>
              <div><Label className="text-muted-foreground text-xs">Status</Label><Badge variant="outline" className={statusColors[viewSub.status]}>{viewSub.status}</Badge></div>
              <Separator />
              <div><Label className="text-muted-foreground text-xs">Billing Cycle</Label><p className="text-sm font-medium">{viewSub.billingCycle}</p></div>
              <div><Label className="text-muted-foreground text-xs">Next Billing</Label><p className="text-sm font-medium">{viewSub.nextBilling}</p></div>
              <div><Label className="text-muted-foreground text-xs">Amount</Label><p className="text-sm font-medium">{viewSub.amount}</p></div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Cancel Confirmation */}
      <AlertDialog open={cancelId !== null} onOpenChange={() => setCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
            <AlertDialogDescription>The user will lose access at the end of their billing period.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setCancelId(null); toast({ title: "Subscription Cancelled" }); }}>Cancel Subscription</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
