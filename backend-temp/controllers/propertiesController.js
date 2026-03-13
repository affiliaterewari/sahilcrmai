const db = require("../database/db")

const mapPropertyRow = (row) => {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    location: row.location,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    area: row.area,
    created_at: row.created_at,
  }
}

exports.createProperty = (req, res) => {
  const userId = req.user.id
  const { title, description, price, location, bedrooms, bathrooms, area } = req.body || {}

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Title is required" })
  }

  const sql = `
    INSERT INTO properties (user_id, title, description, price, location, bedrooms, bathrooms, area)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `
  const params = [
    userId,
    title.trim(),
    description || null,
    price || null,
    location || null,
    bedrooms || null,
    bathrooms || null,
    area || null,
  ]

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error",
        error: err.message,
      })
    }

    db.get("SELECT * FROM properties WHERE id = ?", [this.lastID], (e, row) => {
      if (e || !row) {
        return res.status(201).json({
          success: true,
          data: [{ id: this.lastID }],
        })
      }
      return res.status(201).json({
        success: true,
        data: [mapPropertyRow(row)],
      })
    })
  })
}

exports.getProperties = (req, res) => {
  const userId = req.user.id
  const sql = `
    SELECT * FROM properties
    WHERE user_id = ?
    ORDER BY created_at DESC
  `

  db.all(sql, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error",
        error: err.message,
      })
    }
    return res.json({
      success: true,
      data: rows.map(mapPropertyRow),
    })
  })
}

exports.getPropertyById = (req, res) => {
  const userId = req.user.id
  const { id } = req.params

  const sql = `
    SELECT * FROM properties
    WHERE id = ? AND user_id = ?
  `

  db.get(sql, [id, userId], (err, row) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error",
        error: err.message,
      })
    }
    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      })
    }
    return res.json({
      success: true,
      data: [mapPropertyRow(row)],
    })
  })
}

