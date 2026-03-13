import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { Upload, Download, Copy, Eye, EyeOff, Globe } from "lucide-react";

function PaymentGatewayCard({ onSave }: { onSave: () => void }) {
  const [keys, setKeys] = useState({
    stripe: "sk_live_51N8x2SJ4kR7mP9qL3wYhZzA",
    razorpay: "rzp_live_8nK4jT5mQ2wR7xL",
    webhook: "whsec_3pX9kR7mL4nT2wQ8jYhZzA5v",
  });
  const [visible, setVisible] = useState({ stripe: false, razorpay: false, webhook: false });

  const toggleVisibility = (key: keyof typeof visible) => setVisible((p) => ({ ...p, [key]: !p[key] }));
  const copyKey = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast({ title: "Copied!", description: `${label} copied to clipboard.` });
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader><CardTitle className="text-base">Payment Gateways</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {([
          { key: "stripe" as const, label: "Stripe Key" },
          { key: "razorpay" as const, label: "Razorpay Key" },
          { key: "webhook" as const, label: "Webhook Secret" },
        ]).map((item) => (
          <div key={item.key} className="space-y-2">
            <Label>{item.label}</Label>
            <div className="flex items-center gap-2">
              <Input
                type={visible[item.key] ? "text" : "password"}
                value={keys[item.key]}
                onChange={(e) => setKeys((p) => ({ ...p, [item.key]: e.target.value }))}
                className="flex-1"
              />
              <Button variant="outline" size="icon" onClick={() => toggleVisibility(item.key)} title={visible[item.key] ? "Hide" : "Show"}>
                {visible[item.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="icon" onClick={() => copyKey(keys[item.key], item.label)} title="Copy">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        <Button onClick={onSave}>Update Keys</Button>
      </CardContent>
    </Card>
  );
}

export default function AdminSettings() {
  

  const handleSave = (section: string) => {
    toast({
      title: "Settings Saved",
      description: `${section} settings have been updated successfully.`,
    });
  };


  const handleBackupAction = (action: string) => {
    toast({
      title: `Backup ${action}`,
      description: `Backup ${action.toLowerCase()} completed successfully.`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
        <p className="text-muted-foreground">Configure platform-wide settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Platform Settings - Enhanced */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">General Platform Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Platform Name</Label><Input defaultValue="RealAI CRM" /></div>
            <div className="space-y-2"><Label>Support Email</Label><Input defaultValue="support@realai.com" /></div>
            <div className="space-y-2"><Label>Default Currency</Label><Input defaultValue="INR" /></div>
            <div className="space-y-2">
              <Label>Platform Logo</Label>
              <div className="flex items-center gap-2">
                <Input type="file" accept="image/*" />
                <Button variant="outline" size="sm"><Upload className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Favicon</Label>
              <div className="flex items-center gap-2">
                <Input type="file" accept="image/*" />
                <Button variant="outline" size="sm"><Upload className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="space-y-2"><Label>Platform URL</Label><Input defaultValue="https://realai.com" /></div>
            <div className="space-y-2"><Label>Admin Contact Number</Label><Input defaultValue="+91 9876543210" /></div>
            <div className="space-y-2">
              <Label>Default Timezone</Label>
              <Select defaultValue="asia-kolkata">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asia-kolkata">Asia/Kolkata (IST)</SelectItem>
                  <SelectItem value="utc">UTC</SelectItem>
                  <SelectItem value="america-new_york">America/New_York (EST)</SelectItem>
                  <SelectItem value="europe-london">Europe/London (GMT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Language</Label>
              <Select defaultValue="en">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">Hindi</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date Format</Label>
              <Select defaultValue="dd/mm/yyyy">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                  <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                  <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => handleSave("General Platform")}>Save Changes</Button>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Security Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Enable Two-Factor Authentication (2FA) for Admin", checked: true },
              { label: "Require Email Verification for New Users", checked: true },
              { label: "Allow Multiple Device Login", checked: false },
              { label: "Block Disposable Emails", checked: true },
            ].map((setting) => (
              <div key={setting.label} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{setting.label}</span>
                <Switch defaultChecked={setting.checked} />
              </div>
            ))}
            <div className="space-y-2"><Label>Password Minimum Length</Label><Input type="number" defaultValue="8" /></div>
            <div className="space-y-2">
              <Label>Session Timeout Duration</Label>
              <Select defaultValue="30">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="240">4 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Maximum Login Attempts</Label><Input type="number" defaultValue="5" /></div>
            <div className="space-y-2"><Label>IP Whitelist (comma separated)</Label><Textarea placeholder="192.168.1.1, 10.0.0.1" /></div>
            <Button onClick={() => handleSave("Security")}>Save Security Settings</Button>
          </CardContent>
        </Card>

        {/* AI Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">AI Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Default AI Model</Label>
              <Select defaultValue="gpt-4">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4">GPT-4</SelectItem>
                  <SelectItem value="gpt-3.5">GPT-3.5 Turbo</SelectItem>
                  <SelectItem value="claude">Claude-3</SelectItem>
                  <SelectItem value="gemini">Gemini Pro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Max AI Replies per Day</Label><Input type="number" defaultValue="1000" /></div>
            <div className="space-y-2"><Label>Max AI Conversations per User</Label><Input type="number" defaultValue="50" /></div>
            <div className="space-y-2"><Label>AI Response Delay (seconds)</Label><Input type="number" defaultValue="2" /></div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Enable AI Auto Reply</span>
              <Switch defaultChecked={true} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Enable AI Lead Detection</span>
              <Switch defaultChecked={true} />
            </div>
            <Button onClick={() => handleSave("AI Configuration")}>Save AI Settings</Button>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Notification Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Admin Notifications</h4>
              {[
                { label: "New User Signup Notification", checked: true },
                { label: "Payment Success Notification", checked: true },
                { label: "Payment Failure Notification", checked: true },
                { label: "New Lead Notification", checked: false },
                { label: "Support Ticket Notification", checked: true },
              ].map((setting) => (
                <div key={setting.label} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{setting.label}</span>
                  <Switch defaultChecked={setting.checked} />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Notification Channels</h4>
              {[
                { label: "Email Notifications", checked: true },
                { label: "SMS Notifications", checked: false },
                { label: "WhatsApp Notifications", checked: false },
              ].map((setting) => (
                <div key={setting.label} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{setting.label}</span>
                  <Switch defaultChecked={setting.checked} />
                </div>
              ))}
            </div>
            <Button onClick={() => handleSave("Notification")}>Save Notification Settings</Button>
          </CardContent>
        </Card>

        {/* Platform Integrations - Removed */}

        {/* Branding / White Label Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Branding Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Custom Domain</Label><Input placeholder="yourdomain.com" /></div>
            <div className="space-y-2">
              <Label>Custom Login Logo</Label>
              <div className="flex items-center gap-2">
                <Input type="file" accept="image/*" />
                <Button variant="outline" size="sm"><Upload className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Custom Email Footer Text</Label>
              <Textarea placeholder="© 2024 Your Company. All rights reserved." defaultValue="© 2024 RealAI Technologies. Powered by AI." />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Remove Platform Branding</span>
              <Switch defaultChecked={false} />
            </div>
            <Button onClick={() => handleSave("Branding")}>Save Branding Settings</Button>
          </CardContent>
        </Card>

        {/* Features - Existing */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Features</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Allow user signups", checked: true },
              { label: "Enable trial period", checked: true },
              { label: "Maintenance mode", checked: false },
              { label: "Auto-suspend on payment failure", checked: true },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{s.label}</span>
                <Switch defaultChecked={s.checked} />
              </div>
            ))}
            <Button onClick={() => handleSave("Features")}>Save Features</Button>
          </CardContent>
        </Card>

        {/* Backup & Data Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Backup & Data Management</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Auto Backup Frequency</Label>
              <Select defaultValue="weekly">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Last Backup: 2 days ago</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Button variant="outline" onClick={() => handleBackupAction("Created")}>Create Backup</Button>
                <Button variant="outline" onClick={() => handleBackupAction("Downloaded")}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" onClick={() => handleBackupAction("Restored")}>Restore Backup</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Template Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Email Templates</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Welcome Email Template</Label>
              <Textarea placeholder="Welcome to our platform..." defaultValue="Welcome to RealAI CRM! We're excited to have you on board." />
            </div>
            <div className="space-y-2">
              <Label>Password Reset Email Template</Label>
              <Textarea placeholder="Reset your password..." defaultValue="Click the link below to reset your password." />
            </div>
            <div className="space-y-2">
              <Label>Payment Confirmation Email</Label>
              <Textarea placeholder="Payment received..." defaultValue="Your payment has been successfully processed." />
            </div>
            <div className="space-y-2">
              <Label>Trial Expiry Reminder Email</Label>
              <Textarea placeholder="Your trial is expiring..." defaultValue="Your trial period will expire in 3 days." />
            </div>
            <Button onClick={() => handleSave("Email Templates")}>Save Templates</Button>
          </CardContent>
        </Card>

        {/* API Configuration - Removed */}

        {/* System Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">System Controls</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Maintenance Mode Message</Label>
              <Textarea placeholder="System under maintenance..." defaultValue="We're performing system maintenance. Please check back soon." />
            </div>
            <div className="space-y-2"><Label>Max Users Limit</Label><Input type="number" defaultValue="10000" /></div>
            <div className="space-y-2"><Label>Max Storage Per User (GB)</Label><Input type="number" defaultValue="5" /></div>
            <div className="space-y-2"><Label>Auto Delete Logs After (days)</Label><Input type="number" defaultValue="30" /></div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Enable Debug Mode</span>
              <Switch defaultChecked={false} />
            </div>
            <Button onClick={() => handleSave("System Controls")}>Save System Settings</Button>
          </CardContent>
        </Card>

        {/* Payment Gateways - Enhanced */}
        <PaymentGatewayCard onSave={() => handleSave("Payment Gateways")} />

        {/* Webhook Settings */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4" />Webhook Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input defaultValue="https://hooks.example.com/webhook/abc123" placeholder="https://your-webhook-url.com" />
            </div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <Input defaultValue="whsec_9kR7mL4nT2wQ8jYhZzA5v" type="password" />
            </div>
            <div className="space-y-2">
              <Label>Event Triggers</Label>
              <div className="space-y-2">
                {["Campaign Sent", "Payment Success", "Lead Created", "Conversation Started"].map((event) => (
                  <div key={event} className="flex items-center gap-2">
                    <Checkbox defaultChecked id={`webhook-${event}`} />
                    <Label htmlFor={`webhook-${event}`} className="text-sm font-normal cursor-pointer">{event}</Label>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={() => handleSave("Webhook")}>Save Webhook Settings</Button>
          </CardContent>
        </Card>

        {/* Invoice Settings - Existing */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Invoice Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Company Name</Label><Input defaultValue="RealAI Technologies Pvt Ltd" /></div>
            <div className="space-y-2"><Label>GST Number</Label><Input defaultValue="27AABCT1234F1ZH" /></div>
            <div className="space-y-2"><Label>Address</Label><Input defaultValue="Mumbai, Maharashtra, India" /></div>
            <Button onClick={() => handleSave("Invoice")}>Save Invoice Settings</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}