/**
 * Meta Webhook Service - Parse and normalize incoming webhook payloads
 * Supports: WhatsApp Cloud API, Instagram Messaging, Facebook Messenger
 */

const META_API_VERSION = "v21.0"
const GRAPH_URL = `https://graph.facebook.com/${META_API_VERSION}`

/**
 * Extract text and attachments from a Meta message
 */
function extractMessageContent(msg) {
  let text = ""
  const attachments = []

  if (msg.text && msg.text.body) {
    text = msg.text.body
  }

  if (msg.attachments && Array.isArray(msg.attachments)) {
    for (const att of msg.attachments) {
      attachments.push({
        type: att.type || "unknown",
        url: att.payload?.url || null,
      })
    }
  }

  // For image/video/audio/document, use caption or type as fallback
  if (!text && msg.caption) text = msg.caption
  if (!text && msg.type === "image") text = "[Image]"
  if (!text && msg.type === "video") text = "[Video]"
  if (!text && msg.type === "audio") text = "[Audio]"
  if (!text && msg.type === "document") text = "[Document]"
  if (!text && msg.type === "location") text = "[Location]"
  if (!text && msg.type === "sticker") text = "[Sticker]"
  if (!text && msg.interactive) {
    const btn = msg.interactive?.button_reply || msg.interactive?.list_reply
    if (btn) text = btn.title || btn.id || "[Interactive]"
  }

  return { text, attachments }
}

/**
 * Parse Page object (Facebook Messenger / Instagram)
 * object === "page"
 */
function parsePagePayload(body) {
  const messages = []
  const entries = body.entry || []

  for (const entry of entries) {
    const pageId = entry.id
    const messaging = entry.messaging || []

    for (const ev of messaging) {
      // Skip echoes (messages we sent)
      if (ev.message?.is_echo) continue
      if (ev.sender?.id === ev.recipient?.id) continue

      const senderId = ev.sender?.id
      if (!senderId) continue

      if (ev.message) {
        const { text, attachments } = extractMessageContent(ev.message)
        messages.push({
          platform: "facebook", // Can be overridden for Instagram by config
          sender_id: String(senderId),
          message: text,
          timestamp: ev.timestamp ? String(ev.timestamp) : new Date().toISOString(),
          attachments,
          page_id: pageId,
          message_id: ev.message.mid,
        })
      }
    }

    // Instagram: changes array (some setups)
    const changes = entry.changes || []
    for (const ch of changes) {
      if (ch.field === "messages" && ch.value?.messages) {
        for (const msg of ch.value.messages) {
          const { text, attachments } = extractMessageContent(msg)
          const from = msg.from
          messages.push({
            platform: "instagram",
            sender_id: String(from),
            message: text,
            timestamp: msg.timestamp ? String(msg.timestamp) : new Date().toISOString(),
            attachments,
            page_id: pageId,
            message_id: msg.id,
          })
        }
      }
    }
  }

  return { messages, pageId: entries[0]?.id }
}

/**
 * Parse WhatsApp Business Account payload
 * object === "whatsapp_business_account"
 */
function parseWhatsAppPayload(body) {
  const messages = []
  const entries = body.entry || []

  for (const entry of entries) {
    const wabaId = entry.id
    const changes = entry.changes || []

    for (const ch of changes) {
      const value = ch.value
      if (!value) continue

      const msgList = value.messages || []
      const phoneNumberId = value.metadata?.phone_number_id
      const from = value.contacts?.[0]?.profile?.name

      for (const msg of msgList) {
        // For WhatsApp Cloud, outgoing messages from the business use the phone_number_id
        // as the sender. We only want to process incoming customer messages to avoid
        // AI reply loops and duplicate conversation entries.
        if (msg.from && String(msg.from) !== String(phoneNumberId)) {
          const { text, attachments } = extractMessageContent(msg)
          messages.push({
            platform: "whatsapp",
            sender_id: String(msg.from),
            message: text,
            timestamp: msg.timestamp ? String(msg.timestamp) : new Date().toISOString(),
            attachments,
            page_id: phoneNumberId || wabaId,
            message_id: msg.id,
            contact_name: from,
          })
        }
      }
    }
  }

  const firstEntry = entries[0]
  const phoneNumberId = firstEntry?.changes?.[0]?.value?.metadata?.phone_number_id || firstEntry?.id
  return { messages, pageId: phoneNumberId, wabaId: firstEntry?.id }
}

/**
 * Normalize incoming webhook body into array of message objects
 * @param {object} body - Parsed JSON body
 * @returns {{ messages: array, platformKey: string, pageId: string }}
 */
function parseWebhookPayload(body) {
  if (!body || typeof body !== "object") {
    return { messages: [], platformKey: null, pageId: null }
  }

  const object = body.object
  if (object === "whatsapp_business_account") {
    const { messages, pageId } = parseWhatsAppPayload(body)
    return { messages, platformKey: "whatsapp", pageId }
  }

  if (object === "page") {
    const { messages, pageId } = parsePagePayload(body)
    // Page can be Facebook or Instagram - we use page_id to look up integration
    return { messages, platformKey: "page", pageId }
  }

  return { messages: [], platformKey: null, pageId: null }
}

/**
 * Determine platform for page object based on integration config
 * Meta sends same structure for FB and IG; we infer from which integration matched
 */
function inferPlatformFromIntegration(integration) {
  if (!integration) return "facebook"
  const platform = integration.platform || ""
  if (platform === "instagram") return "instagram"
  if (platform === "facebook") return "facebook"
  return "facebook"
}

/**
 * Send message via Meta Graph API
 * Supports text and basic media payloads for WhatsApp.
 */
async function sendMessageViaMeta(config) {
  const { platform, recipientId, message, accessToken, phoneNumberId, pageId, payload } = config

  if (!accessToken) {
    throw new Error("Access token required")
  }

  let url, body

  if (platform === "whatsapp") {
    if (!phoneNumberId) throw new Error("Phone number ID required for WhatsApp")
    url = `${GRAPH_URL}/${phoneNumberId}/messages`

    const base = {
      messaging_product: "whatsapp",
      to: recipientId.replace(/\D/g, ""),
    }

    const media = payload || {}

    if (media.type === "image" && media.image_url) {
      body = {
        ...base,
        type: "image",
        image: { link: media.image_url },
      }
    } else if (media.type === "video" && media.video_url) {
      body = {
        ...base,
        type: "video",
        video: { link: media.video_url },
      }
    } else if (media.type === "document" && media.document_url) {
      body = {
        ...base,
        type: "document",
        document: { link: media.document_url },
      }
    } else {
      body = {
        ...base,
        type: "text",
        text: { body: message },
      }
    }
  } else {
    // Instagram & Facebook Messenger
    const recipient = { id: recipientId }
    url = `${GRAPH_URL}/me/messages`
    body = {
      recipient,
      message: { text: message },
      messaging_type: "RESPONSE",
    }
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error?.message || `Meta API error: ${res.status}`)
  }
  return data
}

module.exports = {
  parseWebhookPayload,
  inferPlatformFromIntegration,
  sendMessageViaMeta,
  META_API_VERSION,
}
