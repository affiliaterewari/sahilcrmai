const OpenAI = require("openai")

const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const openai = OPENAI_API_KEY ? new OpenAI({ apiKey: OPENAI_API_KEY }) : null

async function generateReply(message, settings) {
  if (!message || typeof message !== "string") return null

  if (!openai) {
    console.warn("AI Error: OPENAI_API_KEY not configured, skipping auto-reply")
    return null
  }

  const prompt =
    settings?.prompt ||
    settings?.ai_agent_purpose ||
    "You are a helpful customer support assistant."

  const tone = settings?.tone_of_conversation || "friendly and professional"

  const restrictions = settings?.ai_restrictions || ""

  const systemPrompt = `
${prompt}

Tone: ${tone}

Restrictions:
${restrictions}

Business Information:
${settings?.business_description || ""}
`

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      max_tokens: 200,
    })

    return response.choices[0].message.content
  } catch (err) {
    console.error("AI Error:", err.message)
    return "Sorry, I couldn't generate a reply right now."
  }
}

module.exports = { generateReply }