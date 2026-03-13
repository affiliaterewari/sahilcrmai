import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MessageSquare, Instagram, Facebook, Calendar, Globe, Webhook, Mail, Video, CreditCard, ExternalLink, AlertTriangle, CheckCircle2, Copy, ArrowRight } from "lucide-react";

const sections = [
  {
    title: "WhatsApp Cloud API",
    icon: MessageSquare,
    badge: "Required",
    description: "This integration allows the CRM to send and receive messages from WhatsApp using Meta's WhatsApp Cloud API.",
    requirements: [
      "Meta Business Manager account",
      "Business verification documents (GST certificate, PAN, address proof)",
      "New phone number (not registered on WhatsApp)",
      "Business website",
      "Business email",
      "Payment method (card or PayPal)",
    ],
    steps: [
      {
        title: "Create Meta Business Manager",
        details: [
          "Go to https://business.facebook.com",
          "Click \"Create Business Account\"",
          "Enter your Business name, Business email, and Business address",
          "Verify your email address by clicking the link sent to your inbox",
        ],
      },
      {
        title: "Verify Your Business",
        details: [
          "Go to Business Settings → Security Center",
          "Click \"Start Verification\"",
          "Upload required documents: GST certificate or business registration, PAN / tax document, Business address proof",
          "Verification usually takes 1–3 business days",
        ],
      },
      {
        title: "Create Meta Developer App",
        details: [
          "Go to https://developers.facebook.com",
          "Click My Apps → Create App",
          "Select \"Business\" as the app type",
          "Enter your App name and Business email",
          "Click \"Create App\" to finish",
        ],
      },
      {
        title: "Add WhatsApp Product",
        details: [
          "Inside the app dashboard, click Add Product",
          "Find WhatsApp and click \"Setup\"",
          "The WhatsApp dashboard will open automatically",
        ],
      },
      {
        title: "Create WhatsApp Business Account",
        details: [
          "Meta will automatically create a WhatsApp Business Account (WABA)",
          "A test phone number will be assigned for sandbox testing",
          "You can use this to send test messages before going live",
        ],
      },
      {
        title: "Add Real Phone Number",
        details: [
          "Click \"Add Phone Number\" in the WhatsApp dashboard",
          "Enter your Business display name, Category, and Website",
          "Verify the phone number via OTP (SMS or voice call)",
          "⚠️ Important: The phone number must NOT already be registered in WhatsApp app. Remove it from WhatsApp first if needed.",
        ],
      },
      {
        title: "Get API Credentials",
        details: [
          "Go to WhatsApp → API Setup in the developer dashboard",
          "Copy the following credentials:",
          "• Phone Number ID",
          "• WhatsApp Business Account ID",
          "• Access Token (generate a permanent token)",
          "These credentials will be required to connect your CRM.",
        ],
      },
      {
        title: "Setup Webhook",
        details: [
          "Go to Configuration → Webhooks in the WhatsApp dashboard",
          "Add your Webhook URL: https://yourcrm.com/webhook/whatsapp",
          "Add a Verify Token (this will be provided in your CRM integration settings)",
          "Subscribe to the \"messages\" webhook field",
          "The webhook allows the CRM to receive incoming messages in real-time",
        ],
      },
      {
        title: "Send Test Message",
        details: [
          "Use the test phone number provided by Meta in the API Setup section",
          "Send a test message to any WhatsApp number",
          "If the message is delivered successfully, the integration is working",
          "Check your CRM inbox to verify the message appears",
        ],
      },
    ],
    credentials: ["Access Token", "Phone Number ID", "WhatsApp Business Account ID"],
  },
  {
    title: "Instagram Messaging",
    icon: Instagram,
    badge: "Optional",
    description: "Allows the CRM to automate replies and manage messages from Instagram using the Instagram Graph API.",
    requirements: [
      "Instagram Business or Creator Account",
      "Facebook Page connected to Instagram",
      "Meta Developer App",
    ],
    steps: [
      {
        title: "Convert Instagram to Business Account",
        details: [
          "Open the Instagram App → Settings → Account",
          "Select \"Switch to Professional Account\"",
          "Choose \"Business\" as the account type",
          "Complete the setup by adding your business category and contact info",
        ],
      },
      {
        title: "Connect Facebook Page",
        details: [
          "Go to Instagram → Edit Profile → Page",
          "Connect your Facebook Business Page to your Instagram account",
          "This is required for API access and messaging",
        ],
      },
      {
        title: "Generate Access Token",
        details: [
          "Go to Meta Developer Dashboard (developers.facebook.com)",
          "Open the Graph API Explorer tool",
          "Generate a token with the following permissions:",
          "• instagram_basic",
          "• instagram_manage_messages",
          "• pages_manage_metadata",
          "• pages_read_engagement",
        ],
      },
      {
        title: "Get Required IDs",
        details: [
          "Get your Page ID by calling: /me/accounts",
          "Get your Instagram Business Account ID by calling: /{page-id}?fields=instagram_business_account",
          "Copy both IDs — they will be needed in the CRM integration settings",
        ],
      },
      {
        title: "Setup Webhook",
        details: [
          "In the Meta Developer Dashboard, go to your app's Webhook settings",
          "Subscribe to the following events: messages, messaging_postbacks",
          "Add your CRM webhook URL for Instagram",
          "This enables the CRM to receive Instagram DMs in real-time",
        ],
      },
    ],
    credentials: ["Facebook Page ID", "Instagram Business Account ID", "Access Token"],
  },
  {
    title: "Facebook Messenger",
    icon: Facebook,
    badge: "Optional",
    description: "Allows automation and message handling from Facebook Messenger using the Messenger Platform API.",
    requirements: [
      "Facebook Business Page with admin access",
      "Meta Developer App",
    ],
    steps: [
      {
        title: "Create Meta App",
        details: [
          "Go to Meta Developers Dashboard (developers.facebook.com)",
          "Click Create App → select \"Business\" type",
          "Enter your app name and connect it to your Business Manager",
        ],
      },
      {
        title: "Add Messenger Product",
        details: [
          "Inside the app dashboard, click Add Product",
          "Find \"Messenger\" and click \"Setup\"",
          "The Messenger settings panel will open",
        ],
      },
      {
        title: "Generate Page Access Token",
        details: [
          "Go to Messenger → Settings in the app dashboard",
          "Select your Facebook Page from the dropdown",
          "Click \"Generate Token\" to create a Page Access Token",
          "Copy and save this token securely",
        ],
      },
      {
        title: "Setup Webhook",
        details: [
          "Add your Webhook URL: https://yourcrm.com/webhook/messenger",
          "Enter the Verify Token from your CRM settings",
          "Subscribe to the following events:",
          "• messages",
          "• message_deliveries",
          "• message_reads",
          "Test by sending a message to your Facebook Page",
        ],
      },
    ],
    credentials: ["Facebook Page ID", "Page Access Token"],
  },
  {
    title: "Email Integration",
    icon: Mail,
    badge: "Optional",
    description: "Configure email sending and receiving for notifications, ticket updates, and automated follow-up emails to leads.",
    requirements: [
      "Email account (Gmail, Outlook, or any SMTP provider)",
      "SMTP credentials",
      "App-specific password (recommended for Gmail)",
    ],
    steps: [
      {
        title: "Choose Email Provider",
        details: [
          "The CRM supports the following email providers:",
          "• Gmail (recommended)",
          "• Outlook / Office 365",
          "• Any custom SMTP provider",
          "Choose the provider that matches your business email",
        ],
      },
      {
        title: "Get SMTP Credentials",
        details: [
          "For Gmail:",
          "• SMTP Host: smtp.gmail.com",
          "• SMTP Port: 587 (TLS) or 465 (SSL)",
          "• Username: your Gmail address",
          "• Password: use an App Password (not your regular password)",
          "",
          "For Outlook:",
          "• SMTP Host: smtp.office365.com",
          "• SMTP Port: 587",
          "",
          "For custom SMTP: Contact your email provider for host, port, and credentials",
        ],
      },
      {
        title: "Generate App Password (Gmail)",
        details: [
          "Go to https://myaccount.google.com/security",
          "Enable 2-Factor Authentication if not already enabled",
          "Go to App Passwords section",
          "Select \"Mail\" and your device, then click \"Generate\"",
          "Copy the 16-character app password",
          "Use this password instead of your regular Gmail password",
        ],
      },
      {
        title: "Configure in CRM",
        details: [
          "Go to Integrations → Email in the CRM",
          "Enter your SMTP host, port, email, and password",
          "Set the sender name and reply-to address",
          "Click \"Test Connection\" to verify settings",
          "Save the configuration once the test passes",
        ],
      },
    ],
    credentials: ["SMTP Host", "SMTP Port", "Email Username", "Email Password / App Password"],
  },
  {
    title: "Google Calendar",
    icon: Calendar,
    badge: "Recommended",
    description: "Sync your calendar to allow leads to book site visits, meetings, and consultations directly through the platform.",
    requirements: [
      "Google account",
      "Google Cloud Console access",
      "Google Calendar API enabled",
    ],
    steps: [
      {
        title: "Create Google Cloud Project",
        details: [
          "Go to https://console.cloud.google.com",
          "Click \"New Project\" and give it a name",
          "Select the project once created",
        ],
      },
      {
        title: "Enable Google Calendar API",
        details: [
          "Go to APIs & Services → Library",
          "Search for \"Google Calendar API\"",
          "Click \"Enable\" to activate the API for your project",
        ],
      },
      {
        title: "Create OAuth Credentials",
        details: [
          "Go to APIs & Services → Credentials",
          "Click \"Create Credentials\" → OAuth Client ID",
          "Configure the consent screen if prompted",
          "Select \"Web Application\" as the application type",
          "Add your CRM's redirect URI as an authorized redirect",
          "Copy the Client ID and Client Secret",
        ],
      },
      {
        title: "Connect in CRM",
        details: [
          "Go to Integrations → Google Calendar in the CRM",
          "Enter your Client ID and Client Secret",
          "Click \"Connect\" to authorize access",
          "Select the calendar you want to sync",
          "Configure availability hours and buffer time between appointments",
        ],
      },
      {
        title: "Test the Integration",
        details: [
          "Share your booking link with a test contact",
          "Have them book a sample appointment",
          "Verify the appointment appears in both Google Calendar and the CRM",
        ],
      },
    ],
    credentials: ["Client ID", "Client Secret"],
  },
  {
    title: "Webhook Integration",
    icon: Webhook,
    badge: "Advanced",
    description: "Connect external services to send and receive data via webhooks for custom automations and integrations.",
    requirements: [
      "External service or server that can receive HTTP POST requests",
      "Basic understanding of JSON payloads",
    ],
    steps: [
      {
        title: "Understand Webhook Events",
        details: [
          "The CRM can send webhook notifications for the following events:",
          "• new_lead_created — when a new lead is captured",
          "• lead_updated — when lead details are modified",
          "• message_received — when a new message arrives",
          "• message_sent — when a message is sent from the CRM",
          "• appointment_booked — when a meeting is scheduled",
          "• payment_received — when a payment is completed",
        ],
      },
      {
        title: "Setup Webhook Endpoint",
        details: [
          "Create an endpoint on your server that can receive POST requests",
          "Example endpoint: POST https://clientwebsite.com/webhook",
          "",
          "Example payload the CRM will send:",
          '{ "event": "new_lead", "name": "John Doe", "phone": "+123456789" }',
          "",
          "Your endpoint should return a 200 status code to confirm receipt",
        ],
      },
      {
        title: "Configure in CRM",
        details: [
          "Go to Integrations → Webhook in the CRM",
          "Enter your webhook endpoint URL",
          "Select which events should trigger the webhook",
          "Add authentication headers if your endpoint requires them",
          "Save the configuration",
        ],
      },
      {
        title: "Test the Webhook",
        details: [
          "Click \"Send Test Payload\" in the webhook settings",
          "Check your server logs to verify the payload was received",
          "Monitor the webhook logs in the CRM to track delivery status",
        ],
      },
    ],
    credentials: ["Webhook URL", "Authentication Headers (optional)"],
  },
  {
    title: "Zoom Integration",
    icon: Video,
    badge: "Optional",
    description: "Automatically create Zoom meetings when appointments are booked through the CRM.",
    requirements: [
      "Zoom account (Pro or higher recommended)",
      "Zoom Marketplace access",
    ],
    steps: [
      {
        title: "Create Zoom App",
        details: [
          "Go to https://marketplace.zoom.us",
          "Click \"Develop\" → \"Build App\"",
          "Select \"Server-to-Server OAuth\" as the app type",
          "Enter your app name and company information",
        ],
      },
      {
        title: "Get Credentials",
        details: [
          "After creating the app, go to the \"App Credentials\" tab",
          "Copy the following:",
          "• Account ID",
          "• Client ID",
          "• Client Secret",
          "These are required to connect the CRM",
        ],
      },
      {
        title: "Enable Required Scopes",
        details: [
          "Go to the \"Scopes\" tab in your Zoom app",
          "Add the following scopes:",
          "• meeting:write — to create meetings",
          "• meeting:read — to read meeting details",
          "Click \"Done\" and activate the app",
        ],
      },
      {
        title: "Connect in CRM",
        details: [
          "Go to Integrations → Zoom in the CRM",
          "Enter your Account ID, Client ID, and Client Secret",
          "Click \"Connect\" to verify the credentials",
          "Test by creating a sample booking — a Zoom link should be generated automatically",
        ],
      },
    ],
    credentials: ["Account ID", "Client ID", "Client Secret"],
  },
  {
    title: "Razorpay Payments",
    icon: CreditCard,
    badge: "Optional",
    description: "Accept payments for bookings and services directly inside the CRM using Razorpay.",
    requirements: [
      "Razorpay account",
      "Business PAN and bank account details (for activation)",
    ],
    steps: [
      {
        title: "Create Razorpay Account",
        details: [
          "Go to https://dashboard.razorpay.com",
          "Sign up with your business email",
          "Complete KYC verification with your business documents",
          "Wait for account activation (usually 1–2 business days)",
        ],
      },
      {
        title: "Generate API Keys",
        details: [
          "Go to Settings → API Keys in the Razorpay Dashboard",
          "Click \"Generate Key\" for Test Mode (for testing) or Live Mode (for production)",
          "Copy the following:",
          "• Key ID (starts with rzp_test_ or rzp_live_)",
          "• Key Secret",
          "⚠️ The Key Secret is shown only once — save it securely",
        ],
      },
      {
        title: "Configure in CRM",
        details: [
          "Go to Integrations → Razorpay in the CRM",
          "Enter your Key ID and Key Secret",
          "Optionally add a Webhook Secret for payment event verification",
          "Save the configuration",
        ],
      },
      {
        title: "Test Payment",
        details: [
          "Use Razorpay Test Mode keys to simulate payments",
          "Create a test booking or invoice in the CRM",
          "Complete a test payment using Razorpay's test card details",
          "Verify the payment status updates in the CRM",
        ],
      },
    ],
    credentials: ["Key ID", "Key Secret", "Webhook Secret (optional)"],
  },
];

export default function SetupGuide() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Setup Guide</h1>
        <p className="text-muted-foreground">Follow these steps to connect your integrations and get started.</p>
      </div>

      <Card className="shadow-brand-sm border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Globe className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground">Getting Started</h3>
              <p className="text-sm text-muted-foreground mt-1">
                This guide will walk you through connecting each integration to the platform. Start with WhatsApp Cloud API as it's the primary messaging channel, then add other integrations based on your business needs.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Accordion type="multiple" className="space-y-3">
        {sections.map((section) => (
          <AccordionItem key={section.title} value={section.title} className="border rounded-lg shadow-brand-sm px-4 data-[state=open]:bg-card">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 flex-1">
                <section.icon className="h-5 w-5 text-primary shrink-0" />
                <span className="text-base font-semibold text-foreground">{section.title}</span>
                <Badge variant="outline" className={
                  section.badge === "Required" ? "bg-destructive/10 text-destructive border-destructive/20" :
                  section.badge === "Recommended" ? "bg-success/10 text-success border-success/20" :
                  section.badge === "Advanced" ? "bg-warning/10 text-warning border-warning/20" :
                  "bg-muted text-muted-foreground"
                }>
                  {section.badge}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {/* Overview */}
              <p className="text-sm text-muted-foreground mb-5">{section.description}</p>

              {/* Requirements */}
              <div className="mb-5">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  Requirements
                </h4>
                <ul className="space-y-1.5 ml-6">
                  {section.requirements.map((req, i) => (
                    <li key={i} className="text-sm text-muted-foreground list-disc">{req}</li>
                  ))}
                </ul>
              </div>

              {/* Step-by-step guide */}
              <div className="mb-5">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                  <ArrowRight className="h-4 w-4 text-primary" />
                  Step-by-Step Setup
                </h4>
                <div className="space-y-4">
                  {section.steps.map((step, i) => (
                    <div key={i} className="border rounded-lg p-4 bg-muted/30">
                      <div className="flex items-start gap-3 mb-2">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-semibold text-primary">{i + 1}</span>
                        </div>
                        <h5 className="text-sm font-semibold text-foreground">{step.title}</h5>
                      </div>
                      <ul className="space-y-1 ml-9">
                        {step.details.map((detail, j) => (
                          <li key={j} className={`text-sm ${detail === "" ? "h-2" : detail.startsWith("•") || detail.startsWith("⚠️") ? "text-muted-foreground" : "text-muted-foreground"}`}>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Required Credentials */}
              <div className="border rounded-lg p-4 bg-primary/5">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  Required Credentials
                </h4>
                <div className="flex flex-wrap gap-2">
                  {section.credentials.map((cred, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {cred}
                    </Badge>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
