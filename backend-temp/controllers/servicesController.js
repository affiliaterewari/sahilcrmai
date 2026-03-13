const db = require("../database/db")

const mapServiceRow = (row) => {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    category: row.category,
    created_at: row.created_at,
  }
}

exports.createService = (req, res) => {
  const userId = req.user.id
  const { name, description, price, category } = req.body || {}

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Name is required" })
  }

  const sql = `
    INSERT INTO services (user_id, name, description, price, category)
    VALUES (?, ?, ?, ?, ?)
  `
  const params = [userId, name.trim(), description || null, price || null, category || null]

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error", error: err.message })
    }

    db.get("SELECT * FROM services WHERE id = ?", [this.lastID], (e, row) => {
      if (e || !row) {
        return res.status(201).json({ id: this.lastID })
      }
      return res.status(201).json(mapServiceRow(row))
    })
  })
}

exports.getServices = (req, res) => {
  const userId = req.user.id
  const sql = `
    SELECT * FROM services
    WHERE user_id = ?
    ORDER BY created_at DESC
  `

  db.all(sql, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Database error", error: err.message })
    }
    return res.json(rows.map(mapServiceRow))
  })
}

exports.getServiceById = (req, res) => {
  const userId = req.user.id
  const { id } = req.params

  const sql = `
    SELECT * FROM services
    WHERE id = ? AND user_id = ?
  `

  db.get(sql, [id, userId], (err, row) => {
    if (err) {
      return res.status(500).json({ message: "Database error", error: err.message })
    }
    if (!row) {
      return res.status(404).json({ message: "Service not found" })
    }
    return res.json(mapServiceRow(row))
  })
}

