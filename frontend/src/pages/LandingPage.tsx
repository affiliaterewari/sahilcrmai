import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Bot, MessageSquare, Zap, BarChart3, Mail, Globe, Calendar,
  Video, CreditCard, ArrowRight, CheckCircle2, Users, Target,
  Sparkles, Send, ChevronRight, Megaphone, Instagram,
} from "lucide-react";
import { motion } from "framer-motion";

const fade = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const },
  }),
};

const channels = [
  { name: "WhatsApp", emoji: "💬" },
  { name: "Instagram", emoji: "📸" },
  { name: "Facebook", emoji: "👍" },
  { name: "Email", emoji: "✉️" },
  { name: "Website Chat", emoji: "🌐" },
];

const features = [
  { icon: Megaphone, title: "WhatsApp Broadcasting", desc: "Send targeted broadcasts and automate replies with WhatsApp Cloud API." },
  { icon: Instagram, title: "Instagram DM Automation", desc: "Auto-reply to Instagram DMs and capture leads from every conversation." },
  { icon: Users, title: "Facebook Messenger Automation", desc: "Engage customers on Messenger with instant AI-powered responses." },
  { icon: Mail, title: "Email Automation", desc: "Automate email replies and follow-ups to nurture leads effortlessly." },
  { icon: Globe, title: "Website Chat Widget", desc: "Add an AI chat widget to your website to capture and convert visitors." },
];

const integrations = [
  { name: "WhatsApp", icon: MessageSquare },
  { name: "Instagram", icon: Instagram },
  { name: "Facebook", icon: Users },
  { name: "Google Calendar", icon: Calendar },
  { name: "Zoom", icon: Video },
  { name: "Razorpay", icon: CreditCard },
  { name: "Email", icon: Mail },
  { name: "Website Chat", icon: Globe },
];

const steps = [
  { num: "01", title: "Connect Your Channels", desc: "Link WhatsApp, Instagram, Facebook, Email and your website chat in minutes." },
  { num: "02", title: "Train Your AI Assistant", desc: "Upload your business info and let AI learn your products, services and FAQs." },
  { num: "03", title: "Start Automating", desc: "Automate conversations, capture leads and book appointments — hands-free." },
];

/* ─── Page ─── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight">RealAI CRM</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#integrations" className="hover:text-foreground transition-colors">Integrations</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild><Link to="/login">Login</Link></Button>
            <Button size="sm" asChild><Link to="/signup">Sign Up</Link></Button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-24">
        {/* bg decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute top-20 right-0 h-72 w-72 rounded-full bg-primary/4 blur-2xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={0}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary mb-8">
              <Sparkles className="h-3.5 w-3.5" /> AI-Powered Customer Engagement
            </span>
          </motion.div>

          <motion.h1
            className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.08]"
            initial="hidden" animate="visible" variants={fade} custom={1}
          >
            Turn Conversations into{" "}
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Customers with AI
            </span>
          </motion.h1>

          <motion.p
            className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed"
            initial="hidden" animate="visible" variants={fade} custom={2}
          >
            Reply instantly across WhatsApp, Instagram, Facebook and Email — manage leads and automate follow-ups with one AI CRM.
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
            initial="hidden" animate="visible" variants={fade} custom={3}
          >
            <Button size="lg" className="gap-2 px-8 shadow-lg shadow-primary/20" asChild>
              <Link to="/signup">Start Free Trial <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="px-8">Book Demo</Button>
            <Button size="lg" variant="ghost" asChild><Link to="/login">Login</Link></Button>
            <Button size="lg" variant="ghost" asChild><Link to="/signup">Sign Up</Link></Button>
          </motion.div>

          {/* Platform chips */}
          <motion.div
            className="mt-16 space-y-4"
            initial="hidden" animate="visible" variants={fade} custom={4}
          >
            <p className="text-sm font-medium text-muted-foreground">All your customer conversations in one place</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {channels.map((ch) => (
                <div key={ch.name} className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
                  <span className="text-lg">{ch.emoji}</span>{ch.name}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Product Preview ── */}
      <section className="py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              One Inbox for All Customer <span className="text-primary">Conversations</span>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Manage WhatsApp, Instagram, Facebook and Email chats inside one unified CRM inbox.
            </p>
          </motion.div>

          <motion.div
            className="mx-auto max-w-5xl rounded-2xl border border-border bg-card shadow-2xl shadow-primary/5 overflow-hidden"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={1}
          >
            {/* browser chrome */}
            <div className="bg-muted/60 px-4 py-3 flex items-center gap-2 border-b border-border">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400/80" />
                <div className="h-3 w-3 rounded-full bg-yellow-400/80" />
                <div className="h-3 w-3 rounded-full bg-green-400/80" />
              </div>
              <div className="ml-4 flex-1 rounded-md bg-background/80 px-3 py-1 text-xs text-muted-foreground font-mono">
                app.realaicrm.com/conversations
              </div>
            </div>

            <div className="grid md:grid-cols-3 min-h-[400px]">
              {/* sidebar list */}
              <div className="border-r border-border p-4 space-y-2">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <MessageSquare className="h-3.5 w-3.5" /> Conversations
                </div>
                {[
                  { n: "Priya Sharma", msg: "I'm interested in the 3BHK...", active: true },
                  { n: "Rahul Mehta", msg: "Can I schedule a visit?", badge: 2 },
                  { n: "Sneha Patel", msg: "What's the price range?" },
                ].map((c) => (
                  <div key={c.n} className={`flex items-center gap-3 rounded-xl p-3 cursor-pointer transition-all ${c.active ? "bg-primary/8 ring-1 ring-primary/20" : "hover:bg-muted/80"}`}>
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {c.n.split(" ").map(w => w[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{c.n}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.msg}</p>
                    </div>
                    {c.badge && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {c.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* chat area */}
              <div className="md:col-span-2 flex flex-col">
                <div className="border-b border-border px-4 py-3 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">PS</div>
                  <div>
                    <p className="text-sm font-semibold">Priya Sharma</p>
                    <p className="text-[11px] text-muted-foreground">via WhatsApp • Hot Lead</p>
                  </div>
                </div>
                <div className="flex-1 p-5 space-y-4">
                  <div className="flex justify-end">
                    <div className="rounded-2xl rounded-tr-md bg-primary/10 px-4 py-2.5 text-sm max-w-[75%]">
                      I'm interested in the 3BHK flat in Bandra. What's the price?
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-primary-foreground" />
                    </div>
                    <div>
                      <div className="rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-sm max-w-[85%]">
                        Great choice! The 3BHK in Bandra is priced at ₹1.2 Cr. It features a sea-facing balcony and modern amenities. Would you like to schedule a site visit this week?
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-muted-foreground">
                        <Sparkles className="h-3 w-3 text-primary" /> AI-generated reply • 2s
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-16 lg:py-28 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              All Your Customer Conversations{" "}
              <span className="text-primary">in One Place</span>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Connect every channel and let AI handle responses, lead capture and follow-ups automatically.
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={i}>
                <Card className="group h-full border-border/60 bg-card hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                      <f.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Automation ── */}
      <section className="py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
                <Zap className="h-3 w-3" /> AI Automation
              </span>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                AI That Replies <span className="text-primary">Instantly</span>
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Your AI assistant automatically replies to customer messages, captures leads and helps schedule meetings — across every channel, 24/7.
              </p>
              <div className="mt-8 space-y-4">
                {["Instant AI replies on all channels", "Automatic lead capture from conversations", "Smart appointment booking & follow-ups"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={2}>
              <Card className="border-border/60 shadow-xl shadow-primary/5">
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-3">
                    <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">RP</div>
                    <div className="rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-sm">
                      Do you have a 2BHK available near HSR Layout?
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <div className="rounded-2xl rounded-tr-md bg-primary/10 px-4 py-2.5 text-sm max-w-[85%]">
                      Yes! We have 3 excellent options in HSR Layout starting at ₹65L. I can send you the details and schedule a visit. When works best for you?
                    </div>
                    <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-primary" /> AI responded in 2 seconds
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Lead Management ── */}
      <section className="py-16 lg:py-28 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div className="order-2 lg:order-1" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={1}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: "Priya Sharma", status: "Hot Lead", color: "bg-destructive/10 text-destructive" },
                  { name: "Rahul Mehta", status: "Warm Lead", color: "bg-orange-100 text-orange-600" },
                  { name: "Sneha Patel", status: "New Lead", color: "bg-primary/10 text-primary" },
                  { name: "Amit Kumar", status: "Qualified", color: "bg-green-100 text-green-600" },
                ].map((lead) => (
                  <Card key={lead.name} className="border-border/60 hover:shadow-lg hover:shadow-primary/5 transition-all">
                    <CardContent className="p-5">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary mb-3">
                        {lead.name.split(" ").map(w => w[0]).join("")}
                      </div>
                      <p className="text-sm font-semibold">{lead.name}</p>
                      <span className={`inline-block mt-2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${lead.color}`}>
                        {lead.status}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>

            <motion.div className="order-1 lg:order-2" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
                <Target className="h-3 w-3" /> Lead Management
              </span>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Turn Messages Into <span className="text-primary">Leads</span>
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Automatically capture leads from chats and manage them inside a powerful CRM pipeline with assignment and status tracking.
              </p>
              <div className="mt-8 space-y-4">
                {["Auto-capture from all channels", "Lead assignment to team members", "Status pipeline tracking"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Integrations ── */}
      <section id="integrations" className="py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Connect All Your <span className="text-primary">Business Tools</span>
            </h2>
            <p className="mt-4 text-muted-foreground">Seamless integrations with the platforms you already use.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {integrations.map((int, i) => (
              <motion.div key={int.name} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={i * 0.4}>
                <Card className="group border-border/60 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/30 transition-all">
                  <CardContent className="flex flex-col items-center justify-center p-6 gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 group-hover:bg-primary/15 flex items-center justify-center transition-colors">
                      <int.icon className="h-6 w-6 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-center">{int.name}</span>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-16 lg:py-28 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How It <span className="text-primary">Works</span>
            </h2>
            <p className="mt-4 text-muted-foreground">Get started in three simple steps.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <motion.div key={s.num} className="relative text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={i}>
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground shadow-lg shadow-primary/20">
                  {s.num}
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%]">
                    <div className="border-t-2 border-dashed border-primary/20" />
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 lg:py-32 bg-primary relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-white/5 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-primary-foreground"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}
          >
            Start Automating Your Customer Conversations Today
          </motion.h2>
          <motion.p
            className="mt-5 text-primary-foreground/70 max-w-xl mx-auto"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={1}
          >
            Join thousands of businesses using AI to close more deals.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={2}
          >
            <Button size="lg" variant="secondary" className="gap-2 px-8 font-semibold shadow-lg" asChild>
              <Link to="/signup">Start Free Trial <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="px-8 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
              Book Demo
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border bg-background py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-bold">RealAI CRM</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">AI-powered CRM for modern businesses.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#integrations" className="hover:text-foreground transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-4">Company</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-4">Account</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link to="/login" className="hover:text-foreground transition-colors">Login</Link></li>
                <li><Link to="/signup" className="hover:text-foreground transition-colors">Sign Up</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} RealAI CRM. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
