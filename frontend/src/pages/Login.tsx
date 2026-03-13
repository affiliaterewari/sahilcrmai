import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, ArrowRight, Eye, EyeOff, MessageSquare, Zap, BarChart3, Shield } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const { login, isLoading, user, authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const type = user.businessType;
    if (type === "real_estate") {
      navigate("/dashboard/real-estate", { replace: true });
    } else if (type === "car_dealership") {
      navigate("/dashboard/car-dealer", { replace: true });
    } else if (type === "travel_agency") {
      navigate("/dashboard/travel", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(false);
    const user = await login(email, password);
    if (!user) {
      setLoginError(true);
      return;
    }

    const type = user.businessType;
    if (type === "real_estate") {
      navigate("/dashboard/real-estate");
    } else if (type === "car_dealership") {
      navigate("/dashboard/car-dealer");
    } else if (type === "travel_agency") {
      navigate("/dashboard/travel");
    } else {
      navigate("/dashboard");
    }
  };

  // While auth is loading or a user is already present (and being redirected),
  // do not render the login page to avoid a flash.
  if (authLoading || user) {
    return null;
  }

  return (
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
      <div className="flex-1 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
              <Bot className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">RealAI CRM</span>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground mt-1">Sign in to your account to continue</p>
          </div>

          <Card className="shadow-brand-lg border-border/50 lg:shadow-xl lg:bg-card" style={{ borderColor: "#E5E7EB" }}>
            {/* Mobile header */}
            <div className="lg:hidden flex flex-col space-y-1.5 p-6 text-center">
              <h3 className="text-xl font-semibold leading-none tracking-tight">Welcome back</h3>
              <p className="text-sm text-muted-foreground">Sign in to your account</p>
            </div>
            <CardContent className="lg:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 lg:focus-visible:ring-[#2E4AD1]"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                    <Link to="/forgot-password" className="text-xs hover:underline" style={{ color: "#2E4AD1" }}>Forgot password?</Link>
                  </div>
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
                <Button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold lg:rounded-lg"
                  style={{ backgroundColor: "#2E4AD1" }}
                  disabled={isLoading}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                {loginError && (
                  <p className="text-sm text-destructive text-center">Wrong username or password</p>
                )}
              </form>
              <div className="mt-6 text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link to="/signup" className="font-medium hover:underline" style={{ color: "#2E4AD1" }}>Sign up</Link>
              </div>
              <div className="mt-2 text-center">
                <Link to="/admin/login" className="text-xs text-muted-foreground hover:text-primary">Admin Login →</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
