# CBDC Studio — Backend API Proxy (`backend/`)

Zero-dependency Node.js HTTP server providing optional server-side proxy endpoints so secrets stay off the browser if you later self-host.

## Endpoints
- `GET  /api/health` — Returns service health, Gemini key status, models, and email relay status.
- `POST /api/gemini` — Proxies text generation to Gemini using `x-goog-api-key`.
- `POST /api/gemini-tts` — Proxies Gemini real AI voice TTS (default female voice: `Sulafat`).
- `POST /api/visitor-notify` — Relays visitor notification to Web3Forms or Formspree.

## Run Locally
```powershell
npm run backend
```
Reads `backend/.env` first, then falls back automatically to the root `.env`.
