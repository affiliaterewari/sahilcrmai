const db = require("../database/db")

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

exports.getCustomFields = (req, res) => {
 const userId = req.user.id
 const { leadId } = req.params

 ensureLeadAccess(leadId, userId, (err, leadRow) => {
  if (err) return res.status(500).json({ message: "Database error", error: err.message })
  if (!leadRow) return res.status(404).json({ message: "Lead not found" })

  db.all(
   "SELECT * FROM lead_custom_fields WHERE lead_id = ?",
   [leadId],
   (e, rows) => {
    if (e) return res.status(500).json({ message: "Database error", error: e.message })
    return res.json(rows)
   }
  )
 })
}

exports.addCustomField = (req, res) => {
 const userId = req.user.id
 const { leadId } = req.params
 const { field_name, field_value } = req.body || {}

 if (!field_name) {
  return res.status(400).json({ message: "field_name is required" })
 }

 ensureLeadAccess(leadId, userId, (err, leadRow) => {
  if (err) return res.status(500).json({ message: "Database error", error: err.message })
  if (!leadRow) return res.status(404).json({ message: "Lead not found" })

  db.run(
   "INSERT INTO lead_custom_fields (lead_id,field_name,field_value) VALUES (?,?,?)",
   [leadId, field_name, field_value || ""],
   function (e) {
    if (e) return res.status(500).json({ message: "Database error", error: e.message })
    db.get("SELECT * FROM lead_custom_fields WHERE id = ?", [this.lastID], (e2, row) => {
     if (e2 || !row) return res.status(201).json({ id: this.lastID })
     return res.status(201).json(row)
    })
   }
  )
 })
}

exports.deleteCustomField = (req, res) => {
 const userId = req.user.id
 const { leadId, fieldId } = req.params

 ensureLeadAccess(leadId, userId, (err, leadRow) => {
  if (err) return res.status(500).json({ message: "Database error", error: err.message })
  if (!leadRow) return res.status(404).json({ message: "Lead not found" })

  db.run(
   "DELETE FROM lead_custom_fields WHERE id = ? AND lead_id = ?",
   [fieldId, leadId],
   function (e) {
    if (e) return res.status(500).json({ message: "Database error", error: e.message })
    if (this.changes === 0) return res.status(404).json({ message: "Custom field not found" })
    return res.json({ message: "Custom field deleted" })
   }
  )
 })
}

