import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, MessageSquare, CreditCard, Users, Bot, Send, CheckCircle, UserPlus, AlertTriangle, Clock, Megaphone, RefreshCw } from "lucide-react";

const notifications = [
  { id: 1, title: "New lead from WhatsApp", desc: "Rahul Sharma sent a message about 3BHK Andheri", time: "2 min ago", icon: MessageSquare, type: "lead" },
  { id: 2, title: "Payment received", desc: "Pro plan subscription renewed — ₹2,999", time: "1 hour ago", icon: CreditCard, type: "billing" },
  { id: 3, title: "AI quota alert", desc: "You've used 80% of your AI replies limit", time: "3 hours ago", icon: Bot, type: "warning" },
  { id: 4, title: "New team member", desc: "Vikram Singh accepted the invitation", time: "Yesterday", icon: Users, type: "team" },
  { id: 5, title: "Site visit scheduled", desc: "Priya Patel booked a visit for tomorrow 11 AM", time: "Yesterday", icon: Bell, type: "calendar" },
  { id: 6, title: "Payment Reminder", desc: "Your next billing is due on March 15, 2026 — ₹2,999", time: "Yesterday", icon: CreditCard, type: "billing" },
  { id: 7, title: "Campaign Sent", desc: 'Campaign "Diwali Offer" has been sent to 1,200 contacts', time: "2 days ago", icon: Send, type: "campaign" },
  { id: 8, title: "Campaign Completed", desc: 'Campaign "Festive Sale" completed with 85% delivery rate', time: "2 days ago", icon: CheckCircle, type: "campaign" },
  { id: 9, title: "Lead Assigned", desc: "Lead Meera Shah has been assigned to Aman", time: "2 days ago", icon: UserPlus, type: "lead" },
  { id: 10, title: "Lead Follow Up Reminder", desc: "Follow up with Rahul Sharma — no reply in 3 days", time: "3 days ago", icon: Clock, type: "warning" },
  { id: 11, title: "Usage Limit Warning", desc: "You have used 80% of your monthly WhatsApp messages", time: "3 days ago", icon: AlertTriangle, type: "warning" },
  { id: 12, title: "Subscription Renewal Reminder", desc: "Your Pro plan renews in 5 days. Ensure payment method is up to date.", time: "4 days ago", icon: RefreshCw, type: "billing" },
  { id: 13, title: "AI Conversation Escalation", desc: "AI escalated conversation with Vikash Jain — requires human review", time: "4 days ago", icon: Bot, type: "warning" },
  { id: 14, title: "Campaign Sent", desc: 'Campaign "New Year Promo" sent to 800 contacts', time: "5 days ago", icon: Megaphone, type: "campaign" },
];

const typeColors: Record<string, string> = {
  lead: "bg-primary/10 text-primary",
  billing: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  team: "bg-info/10 text-info",
  calendar: "bg-chart-5/10 text-chart-5",
  campaign: "bg-primary/10 text-primary",
};

export default function Notifications() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        <p className="text-muted-foreground">Stay updated on your activities.</p>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <Card key={n.id} className="shadow-brand-sm hover:shadow-brand-md transition-shadow cursor-pointer">
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${typeColors[n.type]}`}>
                <n.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground">{n.title}</p>
                <p className="text-sm text-muted-foreground truncate">{n.desc}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
