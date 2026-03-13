const db = require("../database/db")

const mapTemplateRow = (row) => {
  if (!row) return null
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    language: row.language,
    category: row.category,
    type: row.type,
    content: row.content,
    buttons: row.buttons ? JSON.parse(row.buttons) : [],
    status: row.status,
    created_at: row.created_at,
  }
}

exports.createTemplate = (req, res) => {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ success: false, message: "Authentication required" })
  }

  const { name, language, category, type, content, buttons } = req.body || {}

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: "Template name is required" })
  }

  const sql = `
    INSERT INTO templates (user_id, name, language, category, type, content, buttons)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `
  const params = [
    userId,
    name.trim(),
    language || null,
    category || null,
    type || null,
    content || "",
    buttons ? JSON.stringify(buttons) : null,
  ]

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ success: false, message: "Template creation failed" })
    }

    db.get("SELECT * FROM templates WHERE id = ?", [this.lastID], (e, row) => {
      if (e || !row) {
        return res.status(201).json({
          success: true,
          data: { id: this.lastID, name: name.trim(), content },
        })
      }
      return res.status(201).json({
        success: true,
        data: mapTemplateRow(row),
      })
    })
  })
}

exports.getTemplates = (req, res) => {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ success: false, message: "Authentication required" })
  }

  const sync = req.query && (req.query.sync === "1" || req.query.sync === "true")

  const loadAndReturn = () => {
    db.all(
      "SELECT * FROM templates WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ success: false, message: "Failed to fetch templates" })
        }
        return res.json({
          success: true,
          data: (rows || []).map(mapTemplateRow),
        })
      }
    )
  }

  if (!sync) {
    return loadAndReturn()
  }

  // Optional sync with Meta templates when ?sync=1
  db.get(
    "SELECT config FROM integrations WHERE user_id = ? AND platform = 'whatsapp'",
    [userId],
    async (err, row) => {
      if (err || !row) {
        return loadAndReturn()
      }
      let config
      try {
        config = JSON.parse(row.config || "{}")
      } catch {
        return loadAndReturn()
      }

      const accessToken = config.accessToken || config.pageAccessToken
      const wabaId = config.wabaId || config.businessAccountId || config.whatsappBusinessAccountId
      if (!accessToken || !wabaId) {
        return loadAndReturn()
      }

      try {
        const url = `https://graph.facebook.com/v21.0/${wabaId}/message_templates`
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
        const data = await response.json()
        const templates = Array.isArray(data.data) ? data.data : []

        templates.forEach((tpl) => {
          const name = tpl.name
          const language = tpl.language || tpl.language_code
          const category = tpl.category
          const status = tpl.status
          const content =
            tpl.components && tpl.components[0] && tpl.components[0].text
              ? tpl.components[0].text
              : null

          if (!name) return

          db.get(
            "SELECT id FROM templates WHERE user_id = ? AND name = ?",
            [userId, name],
            (e, existing) => {
              if (e) return
              if (existing) {
                db.run(
                  "UPDATE templates SET language = ?, category = ?, status = ?, content = ? WHERE id = ?",
                  [language || null, category || null, status || null, content || null, existing.id]
                )
              } else {
                db.run(
                  "INSERT INTO templates (user_id, name, language, category, status, content) VALUES (?,?,?,?,?,?)",
                  [userId, name, language || null, category || null, status || null, content || null]
                )
              }
            }
          )
        })
      } catch (e) {
        // fail silently and just return local templates
      } finally {
        loadAndReturn()
      }
    }
  )
}

exports.deleteTemplate = (req, res) => {
  const userId = req.user?.id
  const { id } = req.params

  if (!userId) {
    return res.status(401).json({ success: false, message: "Authentication required" })
  }

  db.run(
    "DELETE FROM templates WHERE id = ? AND user_id = ?",
    [id, userId],
    function (err) {
      if (err) {
        return res.status(500).json({ success: false, message: "Failed to delete template" })
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, message: "Template not found" })
      }
      return res.json({ success: true, message: "Template deleted" })
    }
  )
}

exports.updateTemplate = (req, res) => {
  const userId = req.user?.id
  const { id } = req.params

  if (!userId) {
    return res.status(401).json({ success: false, message: "Authentication required" })
  }

  const { name, language, category, type, content, buttons, status } = req.body || {}

  db.get(
    "SELECT * FROM templates WHERE id = ? AND user_id = ?",
    [id, userId],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Failed to load template" })
      }
      if (!existing) {
        return res.status(404).json({ success: false, message: "Template not found" })
      }

      const sql = `
        UPDATE templates
        SET name = ?, language = ?, category = ?, type = ?, content = ?, buttons = ?, status = ?
        WHERE id = ? AND user_id = ?
      `
      const params = [
        name ? name.trim() : existing.name,
        language ?? existing.language,
        category ?? existing.category,
        type ?? existing.type,
        content ?? existing.content,
        buttons ? JSON.stringify(buttons) : existing.buttons,
        status ?? existing.status,
        id,
        userId,
      ]

      db.run(sql, params, function (updateErr) {
        if (updateErr) {
          return res.status(500).json({ success: false, message: "Failed to update template" })
        }

        db.get("SELECT * FROM templates WHERE id = ?", [id], (e, row) => {
          if (e || !row) {
            return res.json({ success: true, message: "Template updated" })
          }
          return res.json({
            success: true,
            data: mapTemplateRow(row),
          })
        })
      })
    }
  )
}