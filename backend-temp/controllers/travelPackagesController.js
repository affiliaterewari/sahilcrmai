const db = require("../database/db")

const mapTravelPackageRow = (row) => {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    destination: row.destination,
    duration: row.duration,
    created_at: row.created_at,
  }
}

exports.createTravelPackage = (req, res) => {
  const userId = req.user.id
  const { title, description, price, destination, duration } = req.body || {}

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Title is required" })
  }

  const sql = `
    INSERT INTO travel_packages (user_id, title, description, price, destination, duration)
    VALUES (?, ?, ?, ?, ?, ?)
  `
  const params = [
    userId,
    title.trim(),
    description || null,
    price || null,
    destination || null,
    duration || null,
  ]

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error",
        error: err.message,
      })
    }

    db.get("SELECT * FROM travel_packages WHERE id = ?", [this.lastID], (e, row) => {
      if (e || !row) {
        return res.status(201).json({
          success: true,
          data: [{ id: this.lastID }],
        })
      }
      return res.status(201).json({
        success: true,
        data: [mapTravelPackageRow(row)],
      })
    })
  })
}

exports.getTravelPackages = (req, res) => {
  const userId = req.user.id
  const sql = `
    SELECT * FROM travel_packages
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
      data: rows.map(mapTravelPackageRow),
    })
  })
}

exports.getTravelPackageById = (req, res) => {
  const userId = req.user.id
  const { id } = req.params

  const sql = `
    SELECT * FROM travel_packages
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
        message: "Travel package not found",
      })
    }
    return res.json({
      success: true,
      data: [mapTravelPackageRow(row)],
    })
  })
}

