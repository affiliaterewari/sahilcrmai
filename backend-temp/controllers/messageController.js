const db = require("../database/db")
const authMiddleware = require("../middleware/authMiddleware")
const { sendMessageViaMeta } = require("../services/metaWebhookService")

/**
 * POST /api/messages/send
 * Send message via WhatsApp, Instagram, or Facebook Messenger
 * Body: { platform, recipient_id, message }
 */
async function sendMessage(req, res) {
  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" })
  }

  const { platform, recipient_id, message } = req.body || {}

  if (!platform || !recipient_id || !message) {
    return res.status(400).json({
      message: "platform, recipient_id, and message are required",
    })
  }

  const validPlatforms = ["whatsapp", "instagram", "facebook"]
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({
      message: "platform must be whatsapp, instagram, or facebook",
    })
  }

  return new Promise((resolve) => {
    const platformCol = platform === "whatsapp" ? "whatsapp" : platform === "instagram" ? "instagram" : "facebook"
    db.all(
      "SELECT * FROM integrations WHERE user_id = ? AND platform = ? AND config IS NOT NULL",
      [userId, platformCol],
      async (err, rows) => {
        if (err) {
          console.error("[Message] DB error:", err)
          return resolve(res.status(500).json({ message: "Database error" }))
        }

        const integration = rows?.[0]
        if (!integration) {
          return resolve(
            res.status(404).json({
              message: `No ${platform} integration found. Connect your account in Integrations.`,
            })
          )
        }

        let config
        try {
          config = JSON.parse(integration.config || "{}")
        } catch (e) {
          return resolve(res.status(500).json({ message: "Invalid integration config" }))
        }

        const accessToken = config.accessToken || config.pageAccessToken
        const phoneNumberId = config.phoneNumberId || config.phone_number_id
        const pageId = config.facebookPageId

        try {
          await sendMessageViaMeta({
            platform,
            recipientId: recipient_id,
            message: String(message),
            accessToken,
            phoneNumberId,
            pageId,
          })
          return resolve(res.status(200).json({ message: "Message sent successfully" }))
        } catch (sendErr) {
          console.error("[Message] Send error:", sendErr.message)
          return resolve(
            res.status(502).json({
              message: "Failed to send message",
              error: sendErr.message,
            })
          )
        }
      }
    )
  })
}

module.exports = { sendMessage }
