const db = require("../database/db")

const VALID_SOURCES = ["WhatsApp", "Instagram", "Facebook", "Website", "Other"]
const VALID_STATUSES = [
 "new lead",
 "contacted",
 "interested",
 "details sent",
 "follow up",
 "negotiation",
 "booking done",
 "deal closed",
]

const mapLeadRow = (row) => {
 if (!row) return null
 return {
  id: row.id,
  name: row.name,
  phone_no: row.phone_no || row.phone || "",
  email: row.email,
  source: row.source,
  value: row.value,
  interested_in: row.interested_in,
  notes: row.notes,
  assigned_agent: row.assigned_agent,
  status: row.status,
  created_at: row.created_at,
  updated_at: row.updated_at,
  external_id: row.external_id,
  platform: row.platform,
 }
}

exports.createLead = (req, res) => {
 const userId = req.user.id
 const {
  name,
  phone_no,
  email,
  source,
  value,
  interested_in,
  notes,
  assigned_agent,
  status,
 } = req.body || {}

 if (!name || !phone_no) {
  return res.status(400).json({ message: "Name and phone_no are required" })
 }

 if (source && !VALID_SOURCES.includes(source)) {
  return res.status(400).json({ message: "Invalid source" })
 }

 if (status && !VALID_STATUSES.includes(status)) {
  return res.status(400).json({ message: "Invalid status" })
 }

 const sql = `
 INSERT INTO leads
 (user_id,name,phone_no,email,source,value,interested_in,notes,assigned_agent,status)
 VALUES (?,?,?,?,?,?,?,?,?,?)
 `
 const params = [
  userId,
  name,
  phone_no,
  email || "",
  source || "Website",
  value || "",
  interested_in || "",
  notes || "",
  assigned_agent || userId,
  status || "new lead",
 ]

 db.run(sql, params, function (err) {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }

  db.get("SELECT * FROM leads WHERE id = ?", [this.lastID], (e, row) => {
   if (e) {
    return res.status(201).json({ id: this.lastID })
   }
   return res.status(201).json(mapLeadRow(row))
  })
 })
}

exports.getLeads = (req, res) => {
 const userId = req.user.id

 const sql = `
 SELECT * FROM leads
 WHERE user_id = ? OR assigned_agent = ?
 ORDER BY created_at DESC
 `

 db.all(sql, [userId, userId], (err, rows) => {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  return res.json(rows.map(mapLeadRow))
 })
}

exports.getLeadById = (req, res) => {
 const userId = req.user.id
 const { id } = req.params

 const sql = `
 SELECT * FROM leads
 WHERE id = ? AND (user_id = ? OR assigned_agent = ?)
 `

 db.get(sql, [id, userId, userId], (err, row) => {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (!row) {
   return res.status(404).json({ message: "Lead not found" })
  }
  return res.json(mapLeadRow(row))
 })
}

exports.updateLead = (req, res) => {
 const userId = req.user.id
 const { id } = req.params
 const {
  name,
  phone_no,
  email,
  source,
  value,
  interested_in,
  notes,
  assigned_agent,
  status,
 } = req.body || {}

 if (source && !VALID_SOURCES.includes(source)) {
  return res.status(400).json({ message: "Invalid source" })
 }
 if (status && !VALID_STATUSES.includes(status)) {
  return res.status(400).json({ message: "Invalid status" })
 }

 const sql = `
 UPDATE leads
 SET
  name = COALESCE(?, name),
  phone_no = COALESCE(?, phone_no),
  email = COALESCE(?, email),
  source = COALESCE(?, source),
  value = COALESCE(?, value),
  interested_in = COALESCE(?, interested_in),
  notes = COALESCE(?, notes),
  assigned_agent = COALESCE(?, assigned_agent),
  status = COALESCE(?, status),
  updated_at = CURRENT_TIMESTAMP
 WHERE id = ?
   AND (user_id = ? OR assigned_agent = ?)
 `

 const params = [
  name || null,
  phone_no || null,
  email || null,
  source || null,
  value || null,
  interested_in || null,
  notes || null,
  assigned_agent || null,
  status || null,
  id,
  userId,
  userId,
 ]

 db.run(sql, params, function (err) {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (this.changes === 0) {
   return res.status(404).json({ message: "Lead not found" })
  }

  db.get(
   "SELECT * FROM leads WHERE id = ?",
   [id],
   (e, row) => {
    if (e || !row) return res.status(200).json({ id })
    return res.json(mapLeadRow(row))
   }
  )
 })
}

exports.deleteLead = (req, res) => {
 const userId = req.user.id
 const { id } = req.params

 const sql = `
 DELETE FROM leads
 WHERE id = ?
   AND (user_id = ? OR assigned_agent = ?)
 `

 db.run(sql, [id, userId, userId], function (err) {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (this.changes === 0) {
   return res.status(404).json({ message: "Lead not found" })
  }

  // Clean up related data
  db.run("DELETE FROM lead_conversations WHERE lead_id = ?", [id])
  db.run("DELETE FROM lead_custom_fields WHERE lead_id = ?", [id])

  return res.json({ message: "Lead deleted" })
 })
}

exports.updateLeadStatus = (req, res) => {
 const userId = req.user.id
 const { id } = req.params
 const { status } = req.body || {}

 if (!status || !VALID_STATUSES.includes(status)) {
  return res.status(400).json({ message: "Invalid status" })
 }

 const sql = `
 UPDATE leads
 SET status = ?, updated_at = CURRENT_TIMESTAMP
 WHERE id = ?
   AND (user_id = ? OR assigned_agent = ?)
 `

 db.run(sql, [status, id, userId, userId], function (err) {
  if (err) {
   return res.status(500).json({ message: "Database error", error: err.message })
  }
  if (this.changes === 0) {
   return res.status(404).json({ message: "Lead not found" })
  }
  return res.json({ id, status })
 })
}