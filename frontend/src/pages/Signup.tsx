import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, type BusinessType } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, ArrowRight, Eye, EyeOff, MessageSquare, Zap, BarChart3, Shield } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const BUSINESS_TYPES: { value: BusinessType; label: string }[] = [
  { value: "real_estate", label: "Real Estate" },
  { value: "car_dealership", label: "Car Dealership" },
  { value: "travel_agency", label: "Travel Agency" },
  { value: "hospital_clinic", label: "Hospital / Clinic" },
  { value: "institute", label: "Institute" },
  { value: "restaurant", label: "Restaurant" },
  { value: "service_business", label: "Service Business" },
  { value: "ecommerce", label: "Ecommerce" },
  { value: "gym", label: "Gym" },
  { value: "other", label: "Other" },
];

export default function Signup() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType | "">("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signup, isLoading } = useAuth();
  const navigate = useNavigate();
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      // Frontend validation - do not submit
      return;
    }
    if (!businessType) return;

    const user = await signup({ name, phone, email, password, businessName, businessType: businessType as BusinessType });
    if (!user) return;
    setSuccessModalOpen(true);
  };

  const handleProceedAfterSignup = () => {
    setSuccessModalOpen(false);
    navigate("/login");
  };

  return (
    <>
      <Dialog open={successModalOpen} onOpenChange={setSuccessModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Success</DialogTitle>
            <DialogDescription>Account created successfully</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end mt-4">
            <Button onClick={handleProceedAfterSignup}>Continue</Button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="min-h-screen flex bg-muted/30">
      {/* Left Brand Panel — Desktop Only */}
      <div
        className="hidden lg:flex lg:w-[48%] relative flex-col items-center justify-center p-16"
        style={{ background: "linear-gradient(165deg, #FFFFFF 0%, #EEF2FF 100%)" }}
      >
        <div className="relative z-10 flex flex-col items-center text-center space-y-8 max-w-md">
          <div className="h-20 w-20 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(46, 74, 209, 0.08)" }}>
            <Bot className="h-12 w-12" style={{ color: "#2E4AD1" }} />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-bold tracking-tight" style={{ color: "#111827" }}>RealAI CRM</h1>
            <p className="text-xl font-medium" style={{ color: "#111827" }}>
              AI Powered CRM
            </p>
          </div>
          <p className="text-base leading-relaxed" style={{ color: "#374151" }}>
            Automate conversations and close more deals with intelligent AI assistants.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "#6B7280" }}>
            Manage WhatsApp, Instagram, Facebook, Email and website chats in one AI-powered platform.
          </p>
          <div className="flex gap-8 mt-10 pt-4">
            {[
              { icon: MessageSquare, label: "Smart Chat" },
              { icon: Zap, label: "Automation" },
              { icon: BarChart3, label: "Analytics" },
              { icon: Shield, label: "Security" },
            ].map((f) => (
              <div key={f.label} className="flex flex-col items-center gap-3">
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: "rgba(46, 74, 209, 0.06)" }}
                >
                  <f.icon className="h-5 w-5" style={{ color: "#2E4AD1" }} />
                </div>
                <span className="text-xs font-medium" style={{ color: "#6B7280" }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in py-8">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
              <Bot className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">RealAI CRM</span>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Create your account</h2>
            <p className="text-muted-foreground mt-1">Start your 14-day free trial</p>
          </div>

          <Card className="shadow-brand-lg border-border/50 lg:shadow-xl lg:bg-card" style={{ borderColor: "#E5E7EB" }}>
            {/* Mobile header */}
            <div className="lg:hidden flex flex-col space-y-1.5 p-6 text-center">
              <h3 className="text-xl font-semibold leading-none tracking-tight">Create your account</h3>
              <p className="text-sm text-muted-foreground">Start your 14-day free trial</p>
            </div>
            <CardContent className="lg:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <Input id="name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required className="h-11 lg:focus-visible:ring-[#2E4AD1]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+91 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required className="h-11 lg:focus-visible:ring-[#2E4AD1]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                  <Input id="email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11 lg:focus-visible:ring-[#2E4AD1]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pr-10 h-11 lg:focus-visible:ring-[#2E4AD1]"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="pr-10 h-11 lg:focus-visible:ring-[#2E4AD1]"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-xs text-destructive">Passwords do not match</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessName" className="text-sm font-medium">Business Name</Label>
                  <Input id="businessName" placeholder="My Business" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required className="h-11 lg:focus-visible:ring-[#2E4AD1]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Business Type</Label>
                  <Select value={businessType} onValueChange={(v) => setBusinessType(v as BusinessType)}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select business type" /></SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold lg:rounded-lg"
                  style={{ backgroundColor: "#2E4AD1" }}
                  disabled={isLoading || !businessType || (!!confirmPassword && password !== confirmPassword)}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                >
                  {isLoading ? "Creating account..." : "Start free trial"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
              <div className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="font-medium hover:underline" style={{ color: "#2E4AD1" }}>Sign in</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </>
  );
}
