import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { Key, Copy, RefreshCw, Globe, Send, Activity } from "lucide-react";

const mockApiLogs = [
  { endpoint: "/api/v1/leads", method: "GET", status: 200, responseTime: "120ms", date: "2026-03-09 14:32" },
  { endpoint: "/api/v1/messages/send", method: "POST", status: 201, responseTime: "340ms", date: "2026-03-09 14:28" },
  { endpoint: "/api/v1/users", method: "GET", status: 200, responseTime: "95ms", date: "2026-03-09 14:15" },
  { endpoint: "/api/v1/webhooks", method: "POST", status: 500, responseTime: "2100ms", date: "2026-03-09 13:58" },
  { endpoint: "/api/v1/leads", method: "POST", status: 201, responseTime: "180ms", date: "2026-03-09 13:45" },
  { endpoint: "/api/v1/analytics", method: "GET", status: 200, responseTime: "450ms", date: "2026-03-09 13:30" },
  { endpoint: "/api/v1/campaigns", method: "POST", status: 403, responseTime: "50ms", date: "2026-03-09 13:12" },
  { endpoint: "/api/v1/users/profile", method: "PUT", status: 200, responseTime: "210ms", date: "2026-03-09 12:55" },
];

export default function AdminAPIManagement() {
  const [apiKey, setApiKey] = useState("sk-live-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6");
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.example.com/webhook/abc123");

  const generateKey = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    const key = "sk-live-" + Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    setApiKey(key);
    toast({ title: "API Key Generated" });
  };

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast({ title: "Copied to clipboard" });
  };

  const testWebhook = () => {
    toast({ title: "Webhook Test Sent", description: "A test payload was sent to the webhook URL." });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">API Management</h1>
        <p className="text-muted-foreground">Manage API keys, webhooks, and monitor API usage</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Keys */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" />API Keys</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>API Key</Label>
              <div className="flex gap-2 mt-1">
                <Input value={apiKey} readOnly className="font-mono text-xs" />
                <Button variant="outline" size="icon" onClick={copyKey}><Copy className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={generateKey}><Key className="h-4 w-4 mr-2" />Generate Key</Button>
              <Button variant="outline" onClick={generateKey}><RefreshCw className="h-4 w-4 mr-2" />Regenerate</Button>
            </div>
          </CardContent>
        </Card>

        {/* Webhook Settings */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" />Webhook Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Webhook URL</Label>
              <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="mt-1" />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => toast({ title: "Webhook Saved" })}>Save</Button>
              <Button variant="outline" onClick={testWebhook}><Send className="h-4 w-4 mr-2" />Test Webhook</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* API Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />API Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Response Time</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockApiLogs.map((log, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-xs">{log.endpoint}</TableCell>
                    <TableCell><Badge variant="outline">{log.method}</Badge></TableCell>
                    <TableCell>
                      <Badge variant="outline" className={log.status < 400 ? "bg-success/10 text-success border-success/20" : "bg-destructive/10 text-destructive border-destructive/20"}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.responseTime}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{log.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
