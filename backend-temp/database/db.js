const sqlite3 = require("sqlite3").verbose()
const path = require("path")

const dbPath = path.resolve(__dirname, "database.sqlite")

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database error:", err)
  } else {
    console.log("SQLite Database connected")
  }
})

/* CREATE TABLES */

db.serialize(() => {

  db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    business_name TEXT,
    business_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Ensure additional user columns exist on older databases
  db.all(`PRAGMA table_info(users)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((col) => col.name === name)
    if (!hasCol("business_name")) {
      db.run(`ALTER TABLE users ADD COLUMN business_name TEXT`)
    }
    if (!hasCol("business_type")) {
      db.run(`ALTER TABLE users ADD COLUMN business_type TEXT`)
    }
    if (!hasCol("booking_username")) {
      db.run(`ALTER TABLE users ADD COLUMN booking_username TEXT`)
    }
    if (!hasCol("avatar")) {
      db.run(`ALTER TABLE users ADD COLUMN avatar TEXT`)
    }
    if (!hasCol("profile_photo")) {
      db.run(`ALTER TABLE users ADD COLUMN profile_photo TEXT`)
    }
    if (!hasCol("theme")) {
      db.run(`ALTER TABLE users ADD COLUMN theme TEXT`)
    }
    if (!hasCol("notifications_enabled")) {
      db.run(`ALTER TABLE users ADD COLUMN notifications_enabled INTEGER DEFAULT 1`)
    }
    if (!hasCol("timezone")) {
      db.run(`ALTER TABLE users ADD COLUMN timezone TEXT`)
    }
  })

  // Leads table with user scoping
  db.run(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    phone_no TEXT,
    email TEXT,
    source TEXT,
    value TEXT,
    interested_in TEXT,
    notes TEXT,
    assigned_agent INTEGER,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Backward‑compatible column adds for existing leads table
  db.all(`PRAGMA table_info(leads)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((c) => c.name === name)
    if (!hasCol("phone_no") && hasCol("phone")) {
      // Rename legacy phone column to phone_no if needed
      // SQLite cannot rename columns easily; keep both and treat phone as phone_no fallback in controllers
    }
    if (!hasCol("phone_no")) db.run(`ALTER TABLE leads ADD COLUMN phone_no TEXT`)
    if (!hasCol("value")) db.run(`ALTER TABLE leads ADD COLUMN value TEXT`)
    if (!hasCol("interested_in")) db.run(`ALTER TABLE leads ADD COLUMN interested_in TEXT`)
    if (!hasCol("notes")) db.run(`ALTER TABLE leads ADD COLUMN notes TEXT`)
    if (!hasCol("assigned_agent")) db.run(`ALTER TABLE leads ADD COLUMN assigned_agent INTEGER`)
    if (!hasCol("status")) db.run(`ALTER TABLE leads ADD COLUMN status TEXT`)
    if (!hasCol("updated_at")) db.run(`ALTER TABLE leads ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP`)
    if (!hasCol("opt_out")) db.run(`ALTER TABLE leads ADD COLUMN opt_out INTEGER DEFAULT 0`)
  })

  db.run(`
  CREATE TABLE IF NOT EXISTS lead_conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER,
    message TEXT,
    sender TEXT,
    attachments TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS lead_custom_fields (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER,
    field_name TEXT,
    field_value TEXT
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS ai_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    business_name TEXT,
    business_type TEXT,
    business_description TEXT,
    business_address TEXT,
    business_contact_phone TEXT,
    cities_served TEXT,
    ai_agent_purpose TEXT,
    tone_of_conversation TEXT,
    ai_response_length TEXT,
    main_product_service TEXT,
    pricing_information TEXT,
    working_days TEXT,
    working_hours_start TEXT,
    working_hours_end TEXT,
    lead_questions TEXT,
    site_visit_times TEXT,
    conversation_goals TEXT,
    ai_restrictions TEXT,
    knowledge_base_file_path TEXT,
    created_at TEXT,
    updated_at TEXT
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS lead_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER,
    user_id INTEGER,
    text TEXT,
    author TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    category TEXT,
    subject TEXT,
    message TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'open',
    created_at TEXT DEFAULT (datetime('now'))
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS support_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER,
    user_id INTEGER,
    message TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    email TEXT,
    role TEXT,
    department TEXT,
    inbox_access TEXT,
    status TEXT DEFAULT 'invited',
    created_at TEXT DEFAULT (datetime('now'))
  )
  `)

  db.run(`
  CREATE TABLE IF NOT EXISTS calendar_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    booking_username TEXT,
    title TEXT,
    date TEXT,
    time TEXT,
    client TEXT,
    phone TEXT,
    location TEXT,
    type TEXT,
    description TEXT,
    lead_name TEXT,
    property_name TEXT,
    status TEXT DEFAULT 'scheduled',
    created_at TEXT DEFAULT (datetime('now'))
  )
  `)

  // Cars inventory
  db.run(`
  CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price REAL,
    location TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Real-estate properties
  db.run(`
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price REAL,
    location TEXT,
    bedrooms INTEGER,
    bathrooms INTEGER,
    area REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Travel packages
  db.run(`
  CREATE TABLE IF NOT EXISTS travel_packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price REAL,
    destination TEXT,
    duration TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Products / services catalog
  db.run(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price REAL,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Add booking_username and avatar to users if missing
  db.all(`PRAGMA table_info(users)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((c) => c.name === name)
    if (!hasCol("booking_username")) db.run(`ALTER TABLE users ADD COLUMN booking_username TEXT`)
    if (!hasCol("avatar")) db.run(`ALTER TABLE users ADD COLUMN avatar TEXT`)
  })

  // Integrations table for Meta (WhatsApp, Instagram, Facebook) configs
  db.run(`
  CREATE TABLE IF NOT EXISTS integrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    platform TEXT NOT NULL,
    config TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Add external_id and platform to leads for webhook-created leads
  db.all(`PRAGMA table_info(leads)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((c) => c.name === name)
    if (!hasCol("external_id")) db.run(`ALTER TABLE leads ADD COLUMN external_id TEXT`)
    if (!hasCol("platform")) db.run(`ALTER TABLE leads ADD COLUMN platform TEXT`)
  })

  // Add platform and external_message_id to lead_conversations
  db.all(`PRAGMA table_info(lead_conversations)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((c) => c.name === name)
    if (!hasCol("platform")) db.run(`ALTER TABLE lead_conversations ADD COLUMN platform TEXT`)
    if (!hasCol("external_message_id")) db.run(`ALTER TABLE lead_conversations ADD COLUMN external_message_id TEXT`)
    if (!hasCol("message_status")) db.run(`ALTER TABLE lead_conversations ADD COLUMN message_status TEXT DEFAULT 'sent'`)
    if (!hasCol("file_url")) db.run(`ALTER TABLE lead_conversations ADD COLUMN file_url TEXT`)
  })

  // Logs table
  db.run(`
  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    user_id INTEGER,
    endpoint TEXT,
    request_data TEXT,
    response_status INTEGER,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Admins table for admin login
  db.run(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Add AI settings columns for auto-reply config
  db.all(`PRAGMA table_info(ai_settings)`, (err, rows) => {
    if (err || !Array.isArray(rows)) return
    const hasCol = (name) => rows.some((c) => c.name === name)
    if (!hasCol("prompt")) db.run(`ALTER TABLE ai_settings ADD COLUMN prompt TEXT`)
    if (!hasCol("model")) db.run(`ALTER TABLE ai_settings ADD COLUMN model TEXT DEFAULT 'gpt-4'`)
    if (!hasCol("max_replies_per_day")) db.run(`ALTER TABLE ai_settings ADD COLUMN max_replies_per_day INTEGER DEFAULT 100`)
    if (!hasCol("max_conversations_per_user")) db.run(`ALTER TABLE ai_settings ADD COLUMN max_conversations_per_user INTEGER DEFAULT 10`)
    if (!hasCol("response_delay")) db.run(`ALTER TABLE ai_settings ADD COLUMN response_delay INTEGER DEFAULT 0`)
    if (!hasCol("auto_reply_enabled")) db.run(`ALTER TABLE ai_settings ADD COLUMN auto_reply_enabled INTEGER DEFAULT 1`)
    if (!hasCol("lead_detection_enabled")) db.run(`ALTER TABLE ai_settings ADD COLUMN lead_detection_enabled INTEGER DEFAULT 1`)
  })

  // WhatsApp templates table
db.run(`
  CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    language TEXT,
    category TEXT,
    type TEXT,
    content TEXT,
    buttons TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)

  // Campaigns table
db.run(`
  CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    template_key TEXT,
    template_content TEXT,
    audience_type TEXT,
    audience_data TEXT,
    schedule_type TEXT DEFAULT 'now',
    schedule_at DATETIME,
    status TEXT DEFAULT 'running',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)


  
  // campaigns analytics 
 // 
db.all(`PRAGMA table_info(campaigns)`, (err, rows) => {
  if (err || !Array.isArray(rows)) return

  const hasCol = (name) => rows.some((c) => c.name === name)

  if (!hasCol("sent"))
    db.run(`ALTER TABLE campaigns ADD COLUMN sent INTEGER DEFAULT 0`)

  if (!hasCol("delivered"))
    db.run(`ALTER TABLE campaigns ADD COLUMN delivered INTEGER DEFAULT 0`)

  if (!hasCol("read"))
    db.run(`ALTER TABLE campaigns ADD COLUMN read INTEGER DEFAULT 0`)

  if (!hasCol("failed"))
    db.run(`ALTER TABLE campaigns ADD COLUMN failed INTEGER DEFAULT 0`)

  if (!hasCol("replies"))
    db.run(`ALTER TABLE campaigns ADD COLUMN replies INTEGER DEFAULT 0`)

  if (!hasCol("status"))
    db.run(`ALTER TABLE campaigns ADD COLUMN status TEXT DEFAULT 'running'`)

  if (!hasCol("total_contacts"))
    db.run(`ALTER TABLE campaigns ADD COLUMN total_contacts INTEGER DEFAULT 0`)

  if (!hasCol("completed_at"))
    db.run(`ALTER TABLE campaigns ADD COLUMN completed_at DATETIME`)
})
  
  // Campaign queue table
  db.run(`
  CREATE TABLE IF NOT EXISTS campaign_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER,
    phone TEXT,
    name TEXT,
    status TEXT DEFAULT 'pending',
    attempts INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)
// Prevent duplicate queue
  db.run(`
    CREATE UNIQUE INDEX IF NOT EXISTS campaign_unique
    ON campaign_queue (campaign_id, phone)
    `)
  
  // Campaign message tracking
  db.run(`
  CREATE TABLE IF NOT EXISTS campaign_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER,
    message_id TEXT,
    phone TEXT,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
  `)
})

module.exports = db