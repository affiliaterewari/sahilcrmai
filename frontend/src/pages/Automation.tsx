import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Zap, Plus, ArrowRight } from "lucide-react";

const automationsData = [
  { id: 1, name: "New Lead Welcome", trigger: "New WhatsApp message", action: "Send welcome + property catalog", status: "active", runs: 234 },
  { id: 2, name: "Site Visit Follow-up", trigger: "After site visit", action: "Send feedback form + next steps", status: "active", runs: 89 },
  { id: 3, name: "Cold Lead Nurture", trigger: "No response in 7 days", action: "Send re-engagement message", status: "paused", runs: 156 },
  { id: 4, name: "Price Drop Alert", trigger: "Price updated", action: "Notify interested leads", status: "active", runs: 45 },
  { id: 5, name: "Birthday Greeting", trigger: "Lead birthday", action: "Send personalized wish", status: "active", runs: 12 },
];

function AnimatedCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;
    const duration = 1000;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);

  return <span ref={ref}>{count}</span>;
}

export default function Automation() {
  const navigate = useNavigate();
  const [automations, setAutomations] = useState(automationsData);

  const toggleStatus = (id: number) => {
    setAutomations(prev =>
      prev.map(a => a.id === id ? { ...a, status: a.status === "active" ? "paused" : "active" } : a)
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Automation Center</h1>
          <p className="text-muted-foreground">Create and manage automated workflows.</p>
        </div>
        <Button onClick={() => navigate("/automation/create")}><Plus className="h-4 w-4 mr-2" />New Automation</Button>
      </div>

      <div className="space-y-3">
        {automations.map((a) => (
          <Card
            key={a.id}
            className="shadow-brand-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-brand-lg cursor-pointer"
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-foreground">{a.name}</h3>
                  <Badge
                    variant="outline"
                    className={
                      a.status === "active"
                        ? "bg-success/10 text-success border-success/20"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {a.status === "active" && (
                      <span className="relative mr-1.5 flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                      </span>
                    )}
                    {a.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {a.trigger} <ArrowRight className="inline h-3 w-3 mx-1" /> {a.action}
                </p>
              </div>
              <div className="text-right shrink-0 flex items-center gap-4">
                <p className="text-sm font-medium text-foreground">
                  <AnimatedCounter target={a.runs} /> runs
                </p>
                <Switch
                  checked={a.status === "active"}
                  onCheckedChange={() => toggleStatus(a.id)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
