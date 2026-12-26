import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')

// Minimal zero-dependency .env loader (checks backend/.env then root .env)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvFile(path.join(__dirname, '.env'))
loadEnvFile(path.join(ROOT_DIR, '.env'))

const PORT = Number(process.env.BACKEND_PORT || process.env.PORT || 8787)
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim()
const GEMINI_MODEL = (process.env.GEMINI_MODEL || process.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash').trim()
const GEMINI_TTS_MODEL = (
  process.env.GEMINI_TTS_MODEL ||
  process.env.VITE_GEMINI_TTS_MODEL ||
  'gemini-2.5-flash-preview-tts'
).trim()
const WEB3FORMS_KEY = (process.env.WEB3FORMS_ACCESS_KEY || process.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim()
const FORMSPREE_ENDPOINT = (process.env.FORMSPREE_ENDPOINT || process.env.VITE_FORMSPREE_ENDPOINT || '').trim()

const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || '*'

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(payload))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > 2 * 1024 * 1024) {
        reject(new Error('Request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    res.end()
    return
  }

  // Health Check
  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      service: 'cbdc-studio-backend',
      uptimeSec: Math.round(process.uptime()),
      geminiConfigured: Boolean(GEMINI_API_KEY),
      geminiModel: GEMINI_MODEL,
      ttsModel: GEMINI_TTS_MODEL,
      emailRelayConfigured: Boolean(WEB3FORMS_KEY || FORMSPREE_ENDPOINT),
      author: {
        name: 'Tushar Kasbe',
        role: 'Software Engineer',
        email: 'buildwithtushh@gmail.com',
        website: 'https://www.tusharkasbe.com',
      },
    })
    return
  }

  // Secure Gemini Text Proxy
  if (req.method === 'POST' && url.pathname === '/api/gemini') {
    if (!GEMINI_API_KEY) {
      sendJson(res, 503, { error: 'GEMINI_API_KEY not configured on backend server.' })
      return
    }
    try {
      const body = await readJsonBody(req)
      const prompt = String(body.prompt || '').trim()
      if (!prompt) {
        sendJson(res, 400, { error: 'Missing prompt' })
        return
      }
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        body.model || GEMINI_MODEL,
      )}:generateContent`
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: body.systemInstruction
            ? { parts: [{ text: String(body.systemInstruction) }] }
            : undefined,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 1600 },
        }),
      })
      const data = await response.json()
      sendJson(res, response.status, data)
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : 'Backend Gemini error' })
    }
    return
  }

  // Secure Gemini TTS Proxy (default female voice: Sulafat)
  if (req.method === 'POST' && url.pathname === '/api/gemini-tts') {
    if (!GEMINI_API_KEY) {
      sendJson(res, 503, { error: 'GEMINI_API_KEY not configured on backend server.' })
      return
    }
    try {
      const body = await readJsonBody(req)
      const text = String(body.text || '').trim()
      const voiceName = String(body.voiceName || 'Sulafat').trim()
      if (!text) {
        sendJson(res, 400, { error: 'Missing text' })
        return
      }
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        GEMINI_TTS_MODEL,
      )}:generateContent`
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      })
      const data = await response.json()
      sendJson(res, response.status, data)
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : 'Backend TTS error' })
    }
    return
  }

  // Optional Visitor Notification Relay
  if (req.method === 'POST' && url.pathname === '/api/visitor-notify') {
    if (!WEB3FORMS_KEY && !FORMSPREE_ENDPOINT) {
      sendJson(res, 200, { status: 'skipped', message: 'No email relay configured.' })
      return
    }
    try {
      const body = await readJsonBody(req)
      const payload = {
        name: String(body.name || 'Visitor'),
        role: String(body.role || 'Learner'),
        email: String(body.email || ''),
        location: String(body.location || ''),
        event: String(body.event || 'Visit'),
      }
      if (WEB3FORMS_KEY) {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `CBDC Studio Visitor: ${payload.name}`,
            ...payload,
          }),
        })
        sendJson(res, r.ok ? 200 : 502, { status: r.ok ? 'sent' : 'failed' })
        return
      }
      const r = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      sendJson(res, r.ok ? 200 : 502, { status: r.ok ? 'sent' : 'failed' })
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : 'Email relay failed' })
    }
    return
  }

  sendJson(res, 404, { error: 'Not found', endpoints: ['/api/health', '/api/gemini', '/api/gemini-tts', '/api/visitor-notify'] })
})

server.listen(PORT, () => {
  console.log(`[cbdc-backend] Listening on http://localhost:${PORT}`)
  console.log(`[cbdc-backend] Health: http://localhost:${PORT}/api/health`)
  console.log(`[cbdc-backend] Gemini configured: ${Boolean(GEMINI_API_KEY)} (${GEMINI_MODEL} / ${GEMINI_TTS_MODEL})`)
})
