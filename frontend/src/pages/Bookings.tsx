import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plane, Calendar, User, MapPin } from "lucide-react";

interface Booking {
  id: number;
  customerName: string;
  packageName: string;
  destination: string;
  travelDate: string;
  status: "confirmed" | "pending" | "cancelled";
  amount: string;
}

const statusColors: Record<string, string> = {
  confirmed: "bg-success/10 text-success",
  pending: "bg-warning/10 text-warning",
  cancelled: "bg-destructive/10 text-destructive",
};

const initialBookings: Booking[] = [
  { id: 1, customerName: "Rahul Sharma", packageName: "Goa Beach Getaway", destination: "Goa", travelDate: "2026-04-15", status: "confirmed", amount: "₹15,000" },
  { id: 2, customerName: "Priya Patel", packageName: "Kashmir Valley Tour", destination: "Srinagar", travelDate: "2026-05-01", status: "confirmed", amount: "₹28,000" },
  { id: 3, customerName: "Amit Kumar", packageName: "Rajasthan Heritage", destination: "Jaipur", travelDate: "2026-03-20", status: "pending", amount: "₹22,000" },
  { id: 4, customerName: "Sneha Reddy", packageName: "Kerala Backwaters", destination: "Alleppey", travelDate: "2026-06-10", status: "cancelled", amount: "₹18,000" },
  { id: 5, customerName: "Vikram Singh", packageName: "Goa Beach Getaway", destination: "Goa", travelDate: "2026-04-20", status: "pending", amount: "₹15,000" },
];

export default function Bookings() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = initialBookings.filter((b) => {
    const q = searchQuery.toLowerCase();
    if (q && !b.customerName.toLowerCase().includes(q) && !b.packageName.toLowerCase().includes(q)) return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
        <p className="text-muted-foreground">View and manage travel bookings.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search bookings..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">{filtered.length} bookings</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <Card key={b.id} className="shadow-brand-sm hover:shadow-brand-md transition-shadow">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className={statusColors[b.status]}>{b.status}</Badge>
                <span className="text-lg font-bold text-primary">{b.amount}</span>
              </div>
              <h3 className="font-semibold text-foreground">{b.packageName}</h3>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><User className="h-3.5 w-3.5" />{b.customerName}</div>
                <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{b.destination}</div>
                <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />{b.travelDate}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Plane className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No bookings found</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
