import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface IntegrationCardProps {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  isConnected: boolean;
  onConnect: () => void;
  onSettings: () => void;
  onDisconnect: () => void;
  connectLabel?: string;
}

export function IntegrationCard({
  name,
  description,
  icon: Icon,
  color,
  isConnected,
  onConnect,
  onSettings,
  onDisconnect,
  connectLabel = "Connect",
}: IntegrationCardProps) {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
      <div className="p-5 flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-foreground">{name}</h3>
            <Badge
              variant="outline"
              className={
                isConnected
                  ? "bg-success/10 text-success border-success/20"
                  : "bg-muted text-muted-foreground"
              }
            >
              {isConnected ? "Connected" : "Not Connected"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isConnected ? (
            <>
              <Button variant="outline" size="sm" onClick={onSettings}>
                Settings
              </Button>
              <Button variant="destructive" size="sm" onClick={onDisconnect}>
                Disconnect
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={onConnect}>
              {connectLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
