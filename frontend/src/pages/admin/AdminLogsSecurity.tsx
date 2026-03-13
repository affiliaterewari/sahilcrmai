import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Shield, Search, Monitor, Globe, AlertTriangle, Activity,
  CheckCircle2, XCircle,
} from "lucide-react";

// ─── Mock Data ──────────────────────────────────────────────────────

const mockLoginLogs = [
  { user: "Rahul Sharma", email: "rahul@email.com", ip: "192.168.1.12", device: "Chrome / Windows", time: "12 Mar 2026 – 10:45 AM", status: "success" as const },
  { user: "Priya Patel", email: "priya@email.com", ip: "10.0.0.45", device: "Safari / macOS", time: "12 Mar 2026 – 10:30 AM", status: "success" as const },
  { user: "Aman Gupta", email: "aman@email.com", ip: "172.16.0.8", device: "Firefox / Linux", time: "12 Mar 2026 – 10:15 AM", status: "failed" as const },
  { user: "Neha Kapoor", email: "neha@email.com", ip: "192.168.2.34", device: "Chrome / Android", time: "12 Mar 2026 – 09:50 AM", status: "success" as const },
  { user: "Vikram Singh", email: "vikram@email.com", ip: "10.0.1.22", device: "Edge / Windows", time: "12 Mar 2026 – 09:30 AM", status: "failed" as const },
  { user: "Divya Reddy", email: "divya@email.com", ip: "192.168.1.55", device: "Chrome / macOS", time: "12 Mar 2026 – 09:15 AM", status: "success" as const },
  { user: "Arjun Nair", email: "arjun@email.com", ip: "172.16.0.90", device: "Safari / iOS", time: "12 Mar 2026 – 08:45 AM", status: "success" as const },
  { user: "Meera Joshi", email: "meera@email.com", ip: "10.0.0.12", device: "Chrome / Windows", time: "11 Mar 2026 – 11:20 PM", status: "success" as const },
];

const mockApiLogs = [
  { endpoint: "POST /api/send-message", method: "POST", user: "Rahul", status: 200, time: "10:50 AM" },
  { endpoint: "GET /api/leads", method: "GET", user: "Priya", status: 200, time: "10:48 AM" },
  { endpoint: "POST /api/campaigns/create", method: "POST", user: "Aman", status: 201, time: "10:42 AM" },
  { endpoint: "PUT /api/users/profile", method: "PUT", user: "Neha", status: 200, time: "10:38 AM" },
  { endpoint: "GET /api/analytics", method: "GET", user: "Vikram", status: 403, time: "10:35 AM" },
  { endpoint: "POST /api/webhooks", method: "POST", user: "System", status: 500, time: "10:30 AM" },
  { endpoint: "DELETE /api/leads/42", method: "DELETE", user: "Rahul", status: 200, time: "10:25 AM" },
  { endpoint: "GET /api/templates", method: "GET", user: "Divya", status: 200, time: "10:20 AM" },
];

const mockErrorLogs = [
  { type: "WhatsApp API Error", service: "Campaign Service", user: "Aman", time: "10:52 AM", message: "Token expired" },
  { type: "Database Timeout", service: "Lead Service", user: "System", time: "10:40 AM", message: "Connection pool exhausted after 30s" },
  { type: "Payment Gateway Error", service: "Billing Service", user: "Rahul", time: "10:22 AM", message: "Razorpay webhook signature mismatch" },
  { type: "AI Model Error", service: "AI Agent Service", user: "Priya", time: "09:55 AM", message: "OpenAI rate limit exceeded" },
  { type: "File Upload Error", service: "Storage Service", user: "Neha", time: "09:30 AM", message: "File size exceeds 10MB limit" },
  { type: "Authentication Error", service: "Auth Service", user: "Unknown", time: "09:12 AM", message: "Invalid refresh token" },
  { type: "Email Delivery Failed", service: "Notification Service", user: "System", time: "08:45 AM", message: "SMTP connection refused" },
];

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

export default function AdminLogsSecurity() {
  const [search, setSearch] = useState("");
  const [loginLogs, setLoginLogs] = useState<typeof mockLoginLogs>(mockLoginLogs);
  const [apiLogs, setApiLogs] = useState<typeof mockApiLogs>(mockApiLogs);
  const [errorLogs, setErrorLogs] = useState<typeof mockErrorLogs>(mockErrorLogs);

  useEffect(() => {
    fetch(`${API_URL}/api/logs?type=login`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setLoginLogs(data.map((l: any) => ({
            user: l.user || "—",
            email: l.email || "—",
            ip: "—",
            device: "—",
            time: l.created_at ? new Date(l.created_at).toLocaleString() : "—",
            status: (l.response_status === 200 ? "success" : "failed") as "success" | "failed",
          })));
        }
      })
      .catch(() => {});
    fetch(`${API_URL}/api/logs?type=api`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setApiLogs(data.map((l: any) => ({
            endpoint: l.endpoint || "—",
            method: "—",
            user: l.user || "—",
            status: l.response_status || 0,
            time: l.created_at ? new Date(l.created_at).toLocaleTimeString() : "—",
          })));
        }
      })
      .catch(() => {});
    fetch(`${API_URL}/api/logs?type=error`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setErrorLogs(data.map((l: any) => ({
            type: "Error",
            service: l.endpoint || "—",
            user: l.user || "—",
            time: l.created_at ? new Date(l.created_at).toLocaleTimeString() : "—",
            message: l.error_message || "—",
          })));
        }
      })
      .catch(() => {});
  }, []);

  const filteredLogins = loginLogs.filter(
    (l) => l.user.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase())
  );
  const filteredApi = apiLogs.filter(
    (l) => l.endpoint.toLowerCase().includes(search.toLowerCase()) || l.user.toLowerCase().includes(search.toLowerCase())
  );
  const filteredErrors = errorLogs.filter(
    (l) => l.type.toLowerCase().includes(search.toLowerCase()) || l.service.toLowerCase().includes(search.toLowerCase()) || l.user.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Logs & Security</h1>
        <p className="text-muted-foreground">Monitor login activity, API usage, and system errors</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Logins Today", value: "124", icon: Monitor, color: "text-primary" },
          { label: "Failed Logins", value: "8", icon: XCircle, color: "text-destructive" },
          { label: "API Calls Today", value: "2,340", icon: Activity, color: "text-primary" },
          { label: "Errors Today", value: "12", icon: AlertTriangle, color: "text-destructive" },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{s.value}</div></CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="login" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="login" className="gap-1.5"><Shield className="h-3.5 w-3.5" />Login Logs</TabsTrigger>
          <TabsTrigger value="api" className="gap-1.5"><Globe className="h-3.5 w-3.5" />API Logs</TabsTrigger>
          <TabsTrigger value="errors" className="gap-1.5"><AlertTriangle className="h-3.5 w-3.5" />Error Logs</TabsTrigger>
        </TabsList>

        {/* Login Logs */}
        <TabsContent value="login">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-5 w-5" />Login Logs</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead className="hidden md:table-cell">Email</TableHead>
                      <TableHead className="hidden lg:table-cell">IP Address</TableHead>
                      <TableHead className="hidden md:table-cell">Device / Browser</TableHead>
                      <TableHead>Login Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogins.map((log, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{log.user}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{log.email}</TableCell>
                        <TableCell className="hidden lg:table-cell font-mono text-xs">{log.ip}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{log.device}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{log.time}</TableCell>
                        <TableCell>
                          {log.status === "success" ? (
                            <Badge variant="outline" className="bg-green-500/15 text-green-600 border-green-500/30 gap-1">
                              <CheckCircle2 className="h-3 w-3" />Success
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-red-500/15 text-red-600 border-red-500/30 gap-1">
                              <XCircle className="h-3 w-3" />Failed
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredLogins.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No login logs found</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Logs */}
        <TabsContent value="api">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-5 w-5" />API Logs</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>API Endpoint</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Response Status</TableHead>
                      <TableHead className="hidden md:table-cell">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApi.map((log, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-xs">{log.endpoint}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{log.method}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{log.user}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={log.status < 400 ? "bg-green-500/15 text-green-600 border-green-500/30" : "bg-red-500/15 text-red-600 border-red-500/30"}>
                            {log.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{log.time}</TableCell>
                      </TableRow>
                    ))}
                    {filteredApi.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No API logs found</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Error Logs */}
        <TabsContent value="errors">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-5 w-5" />Error Logs</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Error Type</TableHead>
                      <TableHead>Service / Module</TableHead>
                      <TableHead className="hidden md:table-cell">User</TableHead>
                      <TableHead className="hidden md:table-cell">Timestamp</TableHead>
                      <TableHead>Error Message</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredErrors.map((log, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Badge variant="outline" className="bg-red-500/15 text-red-600 border-red-500/30 text-xs">{log.type}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{log.service}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{log.user}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{log.time}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{log.message}</TableCell>
                      </TableRow>
                    ))}
                    {filteredErrors.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No error logs found</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
