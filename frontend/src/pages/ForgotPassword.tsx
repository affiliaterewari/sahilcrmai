import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Bot, ArrowLeft, Mail, CheckCircle2, Lock, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Step = "email" | "otp" | "newPassword" | "success";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const otpFilled = useRef(false);

  // Auto-fill OTP with typing animation
  useEffect(() => {
    if (step !== "otp" || otpFilled.current) return;
    otpFilled.current = true;
    const digits = "123456";
    let i = 0;
    const interval = setInterval(() => {
      if (i < digits.length) {
        setOtp(digits.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [step]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    otpFilled.current = false;
    setStep("otp");
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setIsLoading(false);
    setStep("newPassword");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    setStep("success");
  };

  const slideVariants = {
    enter: { opacity: 0, x: 20 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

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
            <p className="text-xl font-medium" style={{ color: "#111827" }}>Account Recovery</p>
          </div>
          <p className="text-base leading-relaxed" style={{ color: "#374151" }}>
            Reset your password securely and get back to managing your conversations.
          </p>
          <div className="flex items-center gap-3 mt-10">
            <Lock className="h-5 w-5" style={{ color: "#2E4AD1" }} />
            <span className="text-sm" style={{ color: "#6B7280" }}>Secure password reset process</span>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#2E4AD1" }}>
              <Bot className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">RealAI CRM</span>
          </div>

          <Card className="shadow-brand-lg border-border/50 lg:shadow-xl lg:bg-card" style={{ borderColor: "#E5E7EB" }}>
            <CardContent className="lg:p-8 p-6">
              <AnimatePresence mode="wait">
                {/* Step 1: Email */}
                {step === "email" && (
                  <motion.div key="email" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">Reset Your Password</h2>
                      <p className="text-muted-foreground mt-1 text-sm">Enter your email address to receive a verification code.</p>
                    </div>
                    <form onSubmit={handleSendOtp} className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="reset-email" className="text-sm font-medium">Email Address</Label>
                        <div className="relative">
                          <Input
                            id="reset-email"
                            type="email"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="h-11 pl-10"
                          />
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                      <Button
                        type="submit"
                        className="w-full h-11 text-sm font-semibold"
                        style={{ backgroundColor: "#2E4AD1" }}
                        disabled={isLoading}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                      >
                        {isLoading ? "Sending..." : "Send OTP"}
                      </Button>
                    </form>
                    <div className="mt-6 text-center">
                      <Link to="/login" className="text-sm font-medium hover:underline inline-flex items-center gap-1" style={{ color: "#2E4AD1" }}>
                        <ArrowLeft className="h-3 w-3" /> Back to Login
                      </Link>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: OTP */}
                {step === "otp" && (
                  <motion.div key="otp" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                    <div className="mb-6 text-center">
                      <div className="h-12 w-12 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: "rgba(46, 74, 209, 0.08)" }}>
                        <Mail className="h-6 w-6" style={{ color: "#2E4AD1" }} />
                      </div>
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">Enter Verification Code</h2>
                      <p className="text-muted-foreground mt-1 text-sm">OTP sent to <span className="font-medium text-foreground">{email}</span></p>
                    </div>
                    <div className="flex justify-center mb-6">
                      <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <Button
                      className="w-full h-11 text-sm font-semibold"
                      style={{ backgroundColor: "#2E4AD1" }}
                      disabled={otp.length < 6 || isLoading}
                      onClick={handleVerifyOtp}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                    >
                      {isLoading ? "Verifying..." : "Verify OTP"}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground mt-4">
                      Didn't receive the code?{" "}
                      <button className="font-medium hover:underline" style={{ color: "#2E4AD1" }} onClick={() => { otpFilled.current = false; setOtp(""); setStep("otp"); }}>
                        Resend
                      </button>
                    </p>
                  </motion.div>
                )}

                {/* Step 3: New Password */}
                {step === "newPassword" && (
                  <motion.div key="newPassword" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">Create New Password</h2>
                      <p className="text-muted-foreground mt-1 text-sm">Enter your new password below.</p>
                    </div>
                    <form onSubmit={handleResetPassword} className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="new-pw" className="text-sm font-medium">New Password</Label>
                        <div className="relative">
                          <Input
                            id="new-pw"
                            type={showNew ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            className="pr-10 h-11"
                          />
                          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowNew(!showNew)} tabIndex={-1}>
                            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-pw" className="text-sm font-medium">Confirm Password</Label>
                        <div className="relative">
                          <Input
                            id="confirm-pw"
                            type={showConfirm ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="pr-10 h-11"
                          />
                          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}>
                            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <Button
                        type="submit"
                        className="w-full h-11 text-sm font-semibold"
                        style={{ backgroundColor: "#2E4AD1" }}
                        disabled={isLoading || !newPassword || newPassword !== confirmPassword}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                      >
                        {isLoading ? "Resetting..." : "Reset Password"}
                      </Button>
                    </form>
                  </motion.div>
                )}

                {/* Step 4: Success */}
                {step === "success" && (
                  <motion.div key="success" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="text-center py-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                      className="h-16 w-16 rounded-full mx-auto mb-6 flex items-center justify-center"
                      style={{ backgroundColor: "rgba(34, 197, 94, 0.1)" }}
                    >
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Password Reset Successfully</h2>
                    <p className="text-muted-foreground mt-2 text-sm">You can now sign in with your new password.</p>
                    <Link to="/login">
                      <Button
                        className="w-full h-11 text-sm font-semibold mt-6"
                        style={{ backgroundColor: "#2E4AD1" }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F35A8")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2E4AD1")}
                      >
                        Back to Login
                      </Button>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
