require("dotenv").config()

const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser")
const rateLimit = require("express-rate-limit")
const cron = require("node-cron")
const templateRoutes = require("./routes/templateRoutes");
const db = require("./database/db");

const authRoutes = require("./routes/authRoutes")
const leadRoutes = require("./routes/leadRoutes")
const carRoutes = require("./routes/carRoutes")
const propertyRoutes = require("./routes/propertyRoutes")
const travelPackageRoutes = require("./routes/travelPackageRoutes")
const serviceRoutes = require("./routes/serviceRoutes")
const conversationRoutes = require("./routes/conversationRoutes")
const leadCustomFieldRoutes = require("./routes/leadCustomFieldRoutes")
const leadNotesRoutes = require("./routes/leadNotesRoutes")
const aiSettingsRoutes = require("./routes/aiSettingsRoutes")
const supportRoutes = require("./routes/supportRoutes")
const userProfileRoutes = require("./routes/userProfileRoutes")
const userRoutes = require("./routes/userRoutes")
const teamRoutes = require("./routes/teamRoutes")
const calendarRoutes = require("./routes/calendarRoutes")
const integrationRoutes = require("./routes/integrationRoutes")
const messageRoutes = require("./routes/messageRoutes")
const webhookRoutes = require("./routes/webhookRoutes")
const campaignRoutes = require("./routes/campaignRoutes")
const logsRoutes = require("./routes/logsRoutes")
const adminRoutes = require("./routes/adminRoutes")
const bookingController = require("./controllers/bookingController")

const path = require("path")

const app = express()

// Basic API rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
})

app.use(limiter)

app.use(
  cors({
    origin: (origin, cb) => {
      const raw = process.env.FRONTEND_ORIGIN || "http://localhost:8080,http://localhost:5173"
      const allowed = raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      // allow non-browser clients (no Origin header)
      if (!origin) return cb(null, true)
      if (allowed.includes(origin)) return cb(null, true)
      return cb(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true,
  })
)
app.use(cookieParser())
app.use("/uploads", require("express").static(path.join(__dirname, "storage")))
app.use(express.json())

// Meta webhooks require raw body
app.use("/webhooks", express.raw({ type: "application/json" }), webhookRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/leads", leadRoutes)
app.use("/api/cars", carRoutes)
app.use("/api/properties", propertyRoutes)
app.use("/api/travel-packages", travelPackageRoutes)
app.use("/api/services", serviceRoutes)
app.use("/api/conversations", conversationRoutes)
app.use("/api/leads", leadCustomFieldRoutes)
app.use("/api/leads", leadNotesRoutes)
app.use("/api/ai-settings", aiSettingsRoutes)
app.use("/api/support", supportRoutes)
app.use("/api/users", userProfileRoutes)
app.use("/api/user", userRoutes)
app.use("/api/team", teamRoutes)
app.use("/api/calendar", calendarRoutes)
app.use("/api/integrations", integrationRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/campaigns", campaignRoutes)
app.use("/api/templates", templateRoutes)
app.use("/api/logs", logsRoutes)
app.use("/admin", adminRoutes)
app.post("/api/book/:username", bookingController.createBooking)

app.get("/api/config", (req, res) => {
  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`
  res.json({
    webhookUrl: `${baseUrl}/webhooks/meta`,
    baseUrl,
  })
})

app.get("/", (req,res)=>{
 res.send("CRM Backend Running")
})

// Environment validation
if(!process.env.META_APP_SECRET){
  console.warn("WARNING: META_APP_SECRET not set");
}

if(!process.env.OPENAI_API_KEY){
  console.warn("WARNING: OPENAI_API_KEY not set");
}

// recover stuck campaign jobs on server start
db.run(
  "UPDATE campaign_queue SET status='pending' WHERE status='sending'"
);

const { processCampaignQueue, isWorkerRunning } = require("./services/campaignWorker");

setInterval(() => {
  processCampaignQueue();
}, 3000);

// Webhook / worker health endpoint
app.get("/health", (req, res) => {
  const result = {
    worker_running: !!isWorkerRunning(),
    pending_queue: 0,
    campaigns_running: 0,
    last_logs: [],
  }

  db.get(
    "SELECT COUNT(*) as cnt FROM campaign_queue WHERE status='pending'",
    [],
    (err, row) => {
      if (!err && row) {
        result.pending_queue = row.cnt || 0
      }
      db.get(
        "SELECT COUNT(*) as cnt FROM campaigns WHERE status='running'",
        [],
        (err2, row2) => {
          if (!err2 && row2) {
            result.campaigns_running = row2.cnt || 0
          }
          db.all(
            "SELECT * FROM logs ORDER BY created_at DESC LIMIT 5",
            [],
            (err3, rows) => {
              if (!err3 && rows) {
                result.last_logs = rows
              }
              return res.json(result)
            }
          )
        }
      )
    }
  )
})

// Activate scheduled campaigns every minute
function activateScheduledCampaigns() {
  db.run(
    "UPDATE campaigns SET status='running' WHERE schedule_type='later' AND schedule_at IS NOT NULL AND schedule_at <= datetime('now') AND status!='running'"
  )
}

cron.schedule("* * * * *", () => {
  activateScheduledCampaigns();
});

const PORT = process.env.PORT || 5000

app.listen(PORT,()=>{
 console.log(`Server running on port ${PORT}`)
})

// Global crash protection
process.on("unhandledRejection", (err)=>{
  console.error("Unhandled Promise Rejection:",err);
});

process.on("uncaughtException", (err)=>{
  console.error("Uncaught Exception:",err);
});