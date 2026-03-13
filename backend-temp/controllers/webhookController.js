const crypto = require("crypto")
const db = require("../database/db")

// HANDLE WHATSAPP MESSAGE STATUS UPDATES
function updateCampaignStats(status, messageId) {
  db.get(
    "SELECT campaign_id, status FROM campaign_messages WHERE message_id = ?",
    [messageId],
    (err, row) => {
      if (err || !row) return

      if (row.status === status) return

      db.run(
        "UPDATE campaign_messages SET status=? WHERE message_id=?",
        [status, messageId]
      )

      const campaignId = row.campaign_id

      if (status === "sent") {
        db.run("UPDATE campaigns SET sent = sent + 1 WHERE id=?", [campaignId])
      }

      if (status === "delivered") {
        db.run("UPDATE campaigns SET delivered = delivered + 1 WHERE id=?", [campaignId])
      }

      if (status === "read") {
        db.run("UPDATE campaigns SET read = read + 1 WHERE id=?", [campaignId])
      }

      if (status === "failed") {
        db.run("UPDATE campaigns SET failed = failed + 1 WHERE id=?", [campaignId])
      }
    }
  )
}

const {
  parseWebhookPayload,
  inferPlatformFromIntegration,
  sendMessageViaMeta,
} = require("../services/metaWebhookService")

/**
 * Verify Meta webhook signature (X-Hub-Signature-256)
 */
function verifyMetaSignature(rawBody, signature, appSecret) {
  if (!signature || !appSecret) return false
  const parts = signature.split("=")
  const hash = parts[1]
  if (!hash) return false
  const expected = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex")
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(expected, "hex"))
  } catch {
    return false
  }
}

/**
 * Find integration by page_id (Facebook Page ID or Instagram Business Account ID)
 */
function findIntegration(pageId, platformKey) {
  return new Promise((resolve) => {
    db.all(
      'SELECT * FROM integrations WHERE platform IN ("facebook", "instagram") AND config IS NOT NULL',
      [],
      (err, rows) => {
        if (err) {
          console.error("[Webhook] findIntegration error:", err)
          return resolve(null)
        }
        for (const row of rows || []) {
          try {
            const config = JSON.parse(row.config || "{}")
            const configFbPageId = config.facebookPageId || config.facebook_page_id
            const configIgId = config.instagramBusinessAccountId || config.instagram_business_account_id
            if (
              String(configFbPageId) === String(pageId) ||
              String(configIgId) === String(pageId)
            ) {
              return resolve({ ...row, config })
            }
          } catch (e) {
            // skip invalid config
          }
        }
        resolve(null)
      }
    )
  })
}

/**
 * Find integration for WhatsApp by phone_number_id
 */
function findWhatsAppIntegration(phoneNumberId) {
  return new Promise((resolve) => {
    db.all(
      'SELECT * FROM integrations WHERE platform = "whatsapp" AND config IS NOT NULL',
      [],
      (err, rows) => {
        if (err) {
          console.error("[Webhook] findWhatsAppIntegration error:", err)
          return resolve(null)
        }
        for (const row of rows || []) {
          try {
            const config = JSON.parse(row.config || "{}")
            if (String(config.phoneNumberId || config.phone_number_id) === String(phoneNumberId)) {
              return resolve({ ...row, config })
            }
          } catch (e) {}
        }
        resolve(null)
      }
    )
  })
}

/**
 * Find or create lead for a webhook message
 */
function findOrCreateLead(userId, senderId, platform, contactName) {
  return new Promise((resolve, reject) => {
    const source = platform === "whatsapp" ? "WhatsApp" : platform === "instagram" ? "Instagram" : "Facebook"
    const name = contactName || `Contact ${senderId}`

    db.get(
      "SELECT id FROM leads WHERE user_id = ? AND external_id = ? AND (source = ? OR platform = ?)",
      [userId, senderId, source, platform],
      (err, row) => {
        if (err) return reject(err)
        if (row) return resolve(row.id)

        db.run(
          `INSERT INTO leads (user_id, name, phone_no, email, source, external_id, platform, assigned_agent, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [userId, name, senderId, "", source, senderId, platform, userId, "new lead"],
          function (e) {
            if (e) return reject(e)
            resolve(this.lastID)
          }
        )
      }
    )
  })
}

/**
 * Store message in lead_conversations (with deduplication by external_message_id)
 */
function storeMessage(leadId, message, sender, attachments, platform, externalMessageId) {
  return new Promise((resolve, reject) => {
    if (externalMessageId) {
      db.get(
        "SELECT id FROM lead_conversations WHERE external_message_id = ?",
        [externalMessageId],
        (err, row) => {
          if (err) return reject(err)
          if (row) return resolve(row.id) // Already stored, skip duplicate
          doInsert()
        }
      )
    } else {
      doInsert()
    }

    function doInsert() {
      const attJson = attachments && attachments.length ? JSON.stringify(attachments) : null
      db.run(
        `INSERT INTO lead_conversations (lead_id, message, sender, attachments, platform, external_message_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [leadId, message || "[No text]", sender, attJson, platform, externalMessageId || null],
        function (e) {
          if (e) return reject(e)
          resolve(this.lastID)
        }
      )
    }
  })
}

/**
 * Get AI settings for user and check if auto-reply is enabled
 */
function getAISettingsAndIntegrationConfig(userId, integration) {
  return new Promise((resolve) => {
    const config = integration?.config || {}
    const enableAI = config.enableAIReplies === true
    if (!enableAI) return resolve({ enableAI: false, settings: null, config })

    db.get(
      "SELECT * FROM ai_settings WHERE user_id = ? ORDER BY id DESC LIMIT 1",
      [userId],
      (err, row) => {
        if (err) return resolve({ enableAI, settings: null, config })
        resolve({ enableAI, settings: row, config })
      }
    )
  })
}

const { generateReply } = require("../services/aiProcessor")

async function generateAIReply(message, settings) {
  if (!settings) return null
  return generateReply(message, settings)
}

/**
 * Process a single normalized message: create/find lead, store message, optionally AI reply
 */
async function processIncomingMessage(normalizedMsg, integration) {
  const userId = integration.user_id
  const platform = normalizedMsg.platform
  const senderId = normalizedMsg.sender_id
  const messageText = normalizedMsg.message
  const attachments = normalizedMsg.attachments || []
  const externalMessageId = normalizedMsg.message_id
  const contactName = normalizedMsg.contact_name

  try {
    const leadId = await findOrCreateLead(userId, senderId, platform, contactName)
    await storeMessage(leadId, messageText, "contact", attachments, platform, externalMessageId)

    db.get(
      "SELECT campaign_id FROM campaign_messages WHERE phone = ? ORDER BY id DESC LIMIT 1",
      [senderId],
      (err, row) => {
        if (row) {
          db.run(
            "UPDATE campaigns SET replies = replies + 1 WHERE id = ?",
            [row.campaign_id]
          )
        }
      }
    )

    const { enableAI, settings, config } = await getAISettingsAndIntegrationConfig(userId, integration)
    if (enableAI && messageText) {
      const aiReply = await generateAIReply(messageText, settings)
      if (aiReply) {
        try {
          await sendMessageViaMeta({
            platform,
            recipientId: senderId,
            message: aiReply,
            accessToken: config.accessToken || config.pageAccessToken,
            phoneNumberId: config.phoneNumberId,
            pageId: config.facebookPageId,
          })
          await storeMessage(leadId, aiReply, "ai", [], platform, null)
        } catch (sendErr) {
          console.error("[Webhook] AI reply send failed:", sendErr.message)
        }
      }
    }

    return { leadId, success: true }
  } catch (err) {
    console.error("[Webhook] processIncomingMessage error:", err)
    throw err
  }
}

/**
 * GET /webhooks/meta - Meta verification
 */
function handleVerify(req, res) {
  const mode = req.query["hub.mode"]
  const token = req.query["hub.verify_token"]
  const challenge = req.query["hub.challenge"]

  if (mode === "subscribe" && token) {
    db.all("SELECT config FROM integrations WHERE config IS NOT NULL", [], (err, rows) => {
      if (err) {
        console.error("[Webhook] Verify DB error:", err)
        return res.sendStatus(403)
      }
      for (const row of rows || []) {
        try {
          const config = JSON.parse(row.config || "{}")
          const verifyToken = config.verifyToken || config.verify_token
          if (verifyToken && token === verifyToken) {
            console.log("[Webhook] Verified successfully")
            return res.status(200).send(challenge)
          }
        } catch (e) {}
      }
      const envToken = process.env.META_VERIFY_TOKEN
      if (envToken && token === envToken) {
        return res.status(200).send(challenge)
      }
      res.sendStatus(403)
    })
  } else {
    res.sendStatus(403)
  }
}

/**
 * POST /webhooks/meta - Meta event notifications
 * Must receive raw body for signature verification
 */
async function handleWebhook(req, res) {
  const rawBody = req.body
  if (!rawBody || !(rawBody instanceof Buffer)) {
    return res.status(400).send("Invalid body")
  }

  const bodyStr = rawBody.toString("utf8")
  let body
  try {
    body = JSON.parse(bodyStr)
  } catch (e) {
    return res.status(400).send("Invalid JSON")
  }

  const { messages, platformKey, pageId } = parseWebhookPayload(body)

// HANDLE WHATSAPP MESSAGE STATUS UPDATES
  if (body.entry) {
    body.entry.forEach((entry) => {
      entry.changes?.forEach((change) => {
        const value = change.value
  
        if (value?.statuses) {
          value.statuses.forEach((statusObj) => {
            const messageId = statusObj.id
            const status = statusObj.status
  
            updateCampaignStats(status, messageId)
          })
        }
      })
    })
  }


  if (messages.length === 0) {
    return res.status(200).send("EVENT_RECEIVED")
  }

  let integration
  if (platformKey === "whatsapp") {
    integration = await findWhatsAppIntegration(pageId)
  } else {
    integration = await findIntegration(pageId, platformKey)
  }

  if (!integration) {
    console.warn("[Webhook] No integration found for pageId:", pageId, "platformKey:", platformKey)
    return res.status(200).send("EVENT_RECEIVED")
  }

  const config = integration.config || {}
  const appSecret = config.appSecret || process.env.META_APP_SECRET
  const signature = req.headers["x-hub-signature-256"]
  if (appSecret && signature) {
    if (!verifyMetaSignature(rawBody, signature, appSecret)) {
      console.warn("[Webhook] Invalid signature")
      return res.status(403).send("Invalid signature")
    }
  }

  for (const msg of messages) {
    if (platformKey === "page" && integration.platform) {
      msg.platform = inferPlatformFromIntegration(integration)
    }
    processIncomingMessage(msg, integration).catch((err) => {
      console.error("[Webhook] Message process error:", err)
    })
  }

  res.status(200).send("EVENT_RECEIVED")
}

module.exports = {
  handleVerify,
  handleWebhook,
}
