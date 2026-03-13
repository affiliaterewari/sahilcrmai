import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Crown, Zap, ArrowRight, TrendingUp, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

const plans = [
  {
    name: "Starter",
    monthly: 999,
    yearly: 9990,
    currency: "₹",
    features: ["500 AI Replies/mo", "2,000 WhatsApp Messages", "2 Agents", "5 GB Storage", "5 Automations", "Email Support"],
    limits: { aiReplies: 500, whatsapp: 2000, agents: 2, storage: 5, automations: 5 },
    popular: false,
  },
  {
    name: "Pro",
    monthly: 2999,
    yearly: 29990,
    currency: "₹",
    features: ["5,000 AI Replies/mo", "10,000 WhatsApp Messages", "5 Agents", "10 GB Storage", "25 Automations", "WhatsApp AI", "Priority Support"],
    limits: { aiReplies: 5000, whatsapp: 10000, agents: 5, storage: 10, automations: 25 },
    popular: true,
  },
  {
    name: "Agency",
    monthly: 7999,
    yearly: 79990,
    currency: "₹",
    features: ["Unlimited AI Replies", "Unlimited Messages", "25 Agents", "50 GB Storage", "Unlimited Automations", "White Label", "Team Members", "Dedicated Support"],
    limits: { aiReplies: -1, whatsapp: -1, agents: 25, storage: 50, automations: -1 },
    popular: false,
  },
];

export default function Billing() {
  const { user } = useAuth();
  const currentPlan = user?.subscription?.plan;
  const sub = user?.subscription;
  const [upgradeModal, setUpgradeModal] = useState(false);
  const [manageModal, setManageModal] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);

  const handleUpgrade = (planName: string) => {
    setSelectedUpgradePlan(planName);
    setUpgradeModal(true);
  };

  const confirmUpgrade = () => {
    setUpgradeModal(false);
    setCancelled(false);
    toast({ title: "Plan Upgraded!", description: `You've been upgraded to the ${selectedUpgradePlan} plan. Changes will reflect shortly.` });
  };

  const activePlan = cancelled ? null : currentPlan;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Billing & Subscription</h1>
        <p className="text-muted-foreground">Manage your plan and payment details.</p>
      </div>

      {sub && !cancelled && (
        <Card className="shadow-brand-sm border-primary/20 bg-primary/5">
          <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Current Plan: {sub.plan}</span>
                <Badge className="bg-success/10 text-success border-success/20">{sub.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Next billing date: March 15, 2026</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setManageModal(true)}>Manage Subscription</Button>
          </CardContent>
        </Card>
      )}

      {cancelled && (
        <Card className="shadow-brand-sm border-warning/20 bg-warning/5">
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <X className="h-5 w-5 text-warning" />
              <span className="font-semibold text-foreground">No Active Plan</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Your subscription has been cancelled. Choose a plan below to continue.</p>
          </CardContent>
        </Card>
      )}

      {/* Usage Overview */}
      {sub && !cancelled && (
        <Card className="shadow-brand-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Usage Overview — {sub.plan} Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: "AI Replies", used: sub.usage.aiReplies, limit: sub.limits.aiReplies },
                { label: "WhatsApp Messages", used: sub.usage.whatsappMessages, limit: sub.limits.whatsappMessages },
                { label: "Agents", used: sub.usage.agents, limit: sub.limits.agents },
                { label: "Storage (GB)", used: sub.usage.storage, limit: sub.limits.storage },
                { label: "Automations", used: sub.usage.automations, limit: sub.limits.automations },
              ].map((u) => (
                <div key={u.label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{u.label}</span>
                    <span className="font-medium text-foreground">{u.used} / {u.limit}</span>
                  </div>
                  <Progress value={(u.used / u.limit) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`shadow-brand-sm relative ${plan.popular ? "border-primary shadow-brand-md ring-1 ring-primary/20" : ""}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="gradient-primary text-primary-foreground">
                  <Zap className="h-3 w-3 mr-1" />Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="text-center pt-8">
              <CardTitle className="text-lg">{plan.name}</CardTitle>
              <div className="mt-3">
                <span className="text-3xl font-bold text-foreground">{plan.currency}{plan.monthly.toLocaleString()}</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {plan.currency}{plan.yearly.toLocaleString()}/year (save {Math.round((1 - plan.yearly / (plan.monthly * 12)) * 100)}%)
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span className="text-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={activePlan === plan.name ? "outline" : plan.popular ? "default" : "outline"}
                disabled={activePlan === plan.name}
                onClick={() => handleUpgrade(plan.name)}
              >
                {activePlan === plan.name ? "Current Plan" : cancelled ? "Select Plan" : "Upgrade"}
                {activePlan !== plan.name && <ArrowRight className="h-4 w-4 ml-2" />}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upgrade Modal */}
      <Dialog open={upgradeModal} onOpenChange={setUpgradeModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade to {selectedUpgradePlan}</DialogTitle>
            <DialogDescription>
              You are about to upgrade to the {selectedUpgradePlan} plan. Your new plan will be activated immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              The upgrade will be prorated based on your current billing cycle. You will be charged the difference.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setUpgradeModal(false)}>Cancel</Button>
              <Button onClick={confirmUpgrade}>Confirm Upgrade</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Manage Subscription Modal */}
      <Dialog open={manageModal} onOpenChange={setManageModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Subscription</DialogTitle>
            <DialogDescription>Manage your current {sub?.plan} plan subscription.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Current Plan</p>
                  <p className="text-xs text-muted-foreground">{sub?.plan} — ₹{plans.find(p => p.name === sub?.plan)?.monthly.toLocaleString()}/mo</p>
                </div>
                <Badge className="bg-success/10 text-success border-success/20">{sub?.status}</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Next Billing Date</p>
                  <p className="text-xs text-muted-foreground">March 15, 2026</p>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Payment Method</p>
                  <p className="text-xs text-muted-foreground">Visa ending in 4242</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setManageModal(false); toast({ title: "Payment method update", description: "Redirecting to payment settings..." }); }}>Update</Button>
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => { setManageModal(false); toast({ title: "Subscription Paused", description: "Your subscription has been paused. You can resume anytime." }); }}>
                Pause Subscription
              </Button>
              <Button variant="destructive" onClick={() => {
                setManageModal(false);
                setCancelled(true);
                toast({ title: "Subscription Cancelled", description: "Your subscription has been cancelled.", variant: "destructive" });
              }}>
                Cancel Subscription
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
