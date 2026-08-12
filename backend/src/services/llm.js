function getGeminiApiUrl() {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
}

function getSarvamApiUrl() {
  return 'https://api.sarvam.ai/v1/chat/completions'
}

function getSarvamModel() {
  return process.env.SARVAM_MODEL || 'sarvam-105b'
}

function hasLlmKey() {
  return Boolean(process.env.SARVAM_API_KEY || process.env.GEMINI_API_KEY)
}

async function callGemini({ prompt, temperature = 0.7, jsonMode = false, timeoutMs = 45000 }) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in backend environment variables.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const generationConfig = { temperature, topP: 1, topK: 1 }
    if (jsonMode) {
      generationConfig.responseMimeType = 'application/json'
    }

    const response = await fetch(`${getGeminiApiUrl()}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig,
      }),
      signal: controller.signal,
    })

    const payload = await response.json()

    if (!response.ok) {
      const reason = payload?.error?.message || 'Gemini API request failed.'
      throw new Error(reason)
    }

    return payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('\n') || ''
  } finally {
    clearTimeout(timeout)
  }
}

async function callSarvam({ prompt, temperature = 0.7, jsonMode = false, timeoutMs = 45000 }) {
  const apiKey = process.env.SARVAM_API_KEY

  if (!apiKey) {
    throw new Error('SARVAM_API_KEY is missing in backend environment variables.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(getSarvamApiUrl(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: getSarvamModel(),
        temperature,
        top_p: 1,
        seed: 42,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
      signal: controller.signal,
    })

    const payload = await response.json()

    if (!response.ok) {
      const reason = payload?.error?.message || payload?.message || 'Sarvam API request failed.'
      throw new Error(reason)
    }

    return payload?.choices?.[0]?.message?.content || ''
  } finally {
    clearTimeout(timeout)
  }
}

async function generateWithLlm({ prompt, temperature = 0.7, jsonMode = false }) {
  if (process.env.SARVAM_API_KEY) {
    return callSarvam({ prompt, temperature, jsonMode })
  }

  if (process.env.GEMINI_API_KEY) {
    return callGemini({ prompt, temperature, jsonMode })
  }

  throw new Error('No LLM API key configured. Set GEMINI_API_KEY or SARVAM_API_KEY.')
}

module.exports = {
  callGemini,
  callSarvam,
  generateWithLlm,
  hasLlmKey,
}
