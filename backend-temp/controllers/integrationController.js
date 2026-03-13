const db = require("../database/db")

/**
 * GET /api/integrations - Get all integrations for current user
 */
function getIntegrations(req, res) {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" })
  }

  db.all(
    "SELECT id, platform, config, created_at, updated_at FROM integrations WHERE user_id = ?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error("[Integration] getIntegrations error:", err)
        return res.status(500).json({ message: "Database error" })
      }

      const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`
      const webhookUrl = `${baseUrl}/webhooks/meta`

      const configs = {}
      for (const row of rows || []) {
        try {
          const config = JSON.parse(row.config || "{}")
          if (["whatsapp", "instagram", "facebook"].includes(row.platform)) {
            config.webhookUrl = config.webhookUrl || webhookUrl
          }
          configs[row.platform] = config
        } catch (e) {
          configs[row.platform] = {}
        }
      }

      return res.json(configs)
    }
  )
}

/**
 * POST /api/integrations - Save integration config
 * Body: { platform, config }
 */
function saveIntegration(req, res) {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" })
  }

  const { platform, config } = req.body || {}
  if (!platform || !config || typeof config !== "object") {
    return res.status(400).json({ message: "platform and config are required" })
  }

  const validPlatforms = ["whatsapp", "instagram", "facebook", "email", "google_calendar", "zoom", "razorpay", "webhook", "website_chat"]
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ message: "Invalid platform" })
  }

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`
  const webhookUrl = `${baseUrl}/webhooks/meta`
  const configToSave = { ...config }
  if (["whatsapp", "instagram", "facebook"].includes(platform)) {
    configToSave.webhookUrl = config.webhookUrl || webhookUrl
  }

  const configStr = JSON.stringify(configToSave)
  const now = new Date().toISOString()

  db.get(
    "SELECT id FROM integrations WHERE user_id = ? AND platform = ?",
    [userId, platform],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ message: "Database error" })
      }

      if (existing) {
        db.run(
          "UPDATE integrations SET config = ?, updated_at = ? WHERE id = ?",
          [configStr, now, existing.id],
          function (e) {
            if (e) return res.status(500).json({ message: "Database error" })
            return res.json({ message: "Integration updated", platform })
          }
        )
      } else {
        db.run(
          "INSERT INTO integrations (user_id, platform, config, updated_at) VALUES (?, ?, ?, ?)",
          [userId, platform, configStr, now],
          function (e) {
            if (e) return res.status(500).json({ message: "Database error" })
            return res.json({ message: "Integration saved", platform })
          }
        )
      }
    }
  )
}

/**
 * DELETE /api/integrations/:platform - Remove integration
 */
function deleteIntegration(req, res) {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" })
  }

  const { platform } = req.params
  if (!platform) {
    return res.status(400).json({ message: "platform required" })
  }

  db.run(
    "DELETE FROM integrations WHERE user_id = ? AND platform = ?",
    [userId, platform],
    function (err) {
      if (err) return res.status(500).json({ message: "Database error" })
      if (this.changes === 0) {
        return res.status(404).json({ message: "Integration not found" })
      }
      return res.json({ message: "Integration removed", platform })
    }
  )
}

module.exports = {
  getIntegrations,
  saveIntegration,
  deleteIntegration,
}
