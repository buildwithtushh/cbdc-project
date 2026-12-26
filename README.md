# CBDC (e₹) Interactive Flow & Architecture Studio

Interactive learning studio for India's **Digital Rupee (CBDC / e₹)** — featuring a **Live `e₹` App Simulator**, **Unified RTSP + DTSP + NPCI Architecture Map**, **Real Gemini AI Female Voice (`Sulafat`)**, **Warm Paper Day Mode & Night Mode**, **Reading Comfort Mode**, and **SRS v1.4 Reference**.

## Project Folder Structure

```text
cbdc-project/
├── frontend/                     # React 19 + TypeScript + Vite 8 + Tailwind v4 UI
│   ├── index.html                # HTML entry, SEO & e₹ favicon
│   ├── public/                   # PWA manifest, Service Worker, icons, _redirects
│   └── src/
│       ├── components/           # Dashboard, Simulator, Architecture, Settings, Modals
│       ├── data/                 # HA RTSP/DTSP data, Simulator layman flows, Audio scripts
│       ├── hooks/                # useGemini, useSpeechNarrator (Gemini TTS + Fallback), usePWA
│       ├── types/                # Shared TypeScript interfaces (ViewId, Node/Edge types)
│       ├── utils/                # Visitor profile cache & opt-in email notification helper
│       ├── App.tsx               # App shell, navigation, Day/Night & Reading Comfort state
│       └── index.css             # Night Mode, Soft Warm Paper Day Mode & Reading Comfort CSS
│
├── backend/                      # Optional zero-dependency Node.js API proxy server
│   ├── server.mjs                # /api/health, /api/gemini, /api/gemini-tts, /api/visitor-notify
│   ├── .env.example              # Server-side env variable template
│   └── README.md                 # Backend endpoint documentation
│
├── scripts/                      # PowerShell automation scripts
│   ├── start-dev.ps1             # Launch frontend (add -WithBackend for API server too)
│   ├── build-all.ps1             # Lint + backend syntax check + production build
│   ├── check-health.ps1          # Verify Node, folders, .env, lint & build status
│   └── deploy-prep.ps1           # Pre-deploy safety check (.env untracked + build + status)
│
├── .github/workflows/deploy.yml  # GitHub Actions workflow (optional)
├── .env.example                  # Frontend/root environment variable template
├── netlify.toml                  # Netlify build, redirects & secrets scan omit config
├── vite.config.ts                # root: 'frontend', envDir: '..', outDir: '../dist'
├── tsconfig.app.json             # TypeScript config targeting frontend/src
└── package.json                  # Unified scripts (dev, backend, lint, build, check)
```

## Quick Start (Windows PowerShell)

```powershell
# 1. Start frontend dev server
.\scripts\start-dev.ps1

# 2. Start BOTH frontend + optional backend proxy
.\scripts\start-dev.ps1 -WithBackend

# Or using npm directly:
npm run dev       # Frontend -> http://localhost:5173
npm run backend   # Backend  -> http://localhost:8787
npm run check     # Lint + backend syntax + production build
```

## Useful Scripts
- `.\scripts\check-health.ps1` — Checks Node, folder layout, `.env`, lint & build readiness
- `.\scripts\build-all.ps1` — Full lint + syntax check + Vite production build (`dist/`)
- `.\scripts\deploy-prep.ps1` — Pre-deploy check before pushing to `master` (Netlify auto-deploys from `dist/`)

## Environment Variables
Copy `.env.example` → `.env` (never commit real `.env` files):
- `VITE_GEMINI_API_KEY` — Powers live Gemini AI Q&A **and** real Gemini AI TTS voices (default: **`Sulafat`** warm natural female)
- `VITE_GEMINI_MODEL` — Defaults to `gemini-2.5-flash`
- `VITE_GEMINI_TTS_MODEL` — Optional, defaults to `gemini-2.5-flash-preview-tts`
- `VITE_WEB3FORMS_ACCESS_KEY` / `VITE_FORMSPREE_ENDPOINT` — Optional visitor email notifications

## Author
- **Name:** Tushar Kasbe
- **Role:** Software Engineer
- **Website:** [www.tusharkasbe.com](https://www.tusharkasbe.com)
- **Email:** [buildwithtushh@gmail.com](mailto:buildwithtushh@gmail.com)

