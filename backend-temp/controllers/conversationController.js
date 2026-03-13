const db = require("../database/db")

// Helper: ensure lead belongs to user
const ensureLeadAccess = (leadId, userId, cb) => {
 db.get(
  "SELECT id FROM leads WHERE id = ? AND (user_id = ? OR assigned_agent = ?)",
  [leadId, userId, userId],
  (err, row) => {
   if (err) return cb(err)
   if (!row) return cb(null, null)
   cb(null, row)
  }
 )
}

exports.createConversation = (req, res) => {
 const userId = req.user.id
 const { lead_id, message, sender, attachments } = req.body || {}

 if (!lead_id || !message || !sender) {
  return res.status(400).json({ message: "lead_id, message and sender are required" })
 }

 if (!["agent", "ai", "system", "contact"].includes(sender)) {
  return res.status(400).json({ message: "Invalid sender" })
 }

 ensureLeadAccess(lead_id, userId, (err, leadRow) => {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (!leadRow) {
   return res.status(404).json({ message: "Lead not found" })
  }

  const sql = `
  INSERT INTO lead_conversations (lead_id,message,sender,attachments)
  VALUES (?,?,?,?)
  `
  const att = attachments ? JSON.stringify(attachments) : null

  db.run(sql, [lead_id, message, sender, att], function (e) {
   if (e) {
    return res.status(500).json({ message: "Database error", error: e.message })
   }

   db.get("SELECT * FROM lead_conversations WHERE id = ?", [this.lastID], (e2, row) => {
    if (e2 || !row) {
     return res.status(201).json({ id: this.lastID })
    }
    return res.status(201).json({
     id: row.id,
     lead_id: row.lead_id,
     message: row.message,
     sender: row.sender,
     attachments: row.attachments ? JSON.parse(row.attachments) : null,
     timestamp: row.timestamp,
    })
   })
  })
 })
}

exports.getConversationsByLead = (req, res) => {
 const userId = req.user.id
 const { lead_id } = req.params

 ensureLeadAccess(lead_id, userId, (err, leadRow) => {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (!leadRow) {
   return res.status(404).json({ message: "Lead not found" })
  }

  db.all(
   "SELECT * FROM lead_conversations WHERE lead_id = ? ORDER BY timestamp ASC",
   [lead_id],
   (e, rows) => {
    if (e) {
     return res.status(500).json({ message: "Database error", error: e.message })
    }
    return res.json(
     rows.map((row) => ({
      id: row.id,
      lead_id: row.lead_id,
      message: row.message,
      sender: row.sender,
      attachments: row.attachments ? JSON.parse(row.attachments) : null,
      timestamp: row.timestamp,
      platform: row.platform || null,
     }))
    )
   }
  )
 })
}

