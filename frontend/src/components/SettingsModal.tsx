import { useState } from 'react'
import { BookOpen, CheckCircle2, Loader2, MapPin, Moon, Send, Settings, Sparkles, Sun, User, Volume2, X } from 'lucide-react'
import type { PWAState } from '../hooks/usePWA'
import type { AudioState } from '../hooks/useSpeechNarrator'
import {
  detectBrowserLocation,
  isEmailNotifyConfigured,
  saveVisitorProfile,
  sendVisitorEmailNotification,
  type VisitorProfile,
} from '../utils/visitorNotify'

export type { VisitorProfile as UserProfile }

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  audio: AudioState
  pwa: PWAState
  userProfile: VisitorProfile
  onChangeUserProfile: (profile: VisitorProfile) => void
  theme: 'night' | 'day'
  onChangeTheme: (theme: 'night' | 'day') => void
  readingMode: 'normal' | 'comfort'
  onChangeReadingMode: (mode: 'normal' | 'comfort') => void
}

const ROLES = ['Learner', 'Developer', 'Solution Architect', 'Bank Operations', 'Product Manager', 'Recruiter', 'Student']

export function SettingsModal({
  open,
  onClose,
  audio,
  pwa,
  userProfile,
  onChangeUserProfile,
  theme,
  onChangeTheme,
  readingMode,
  onChangeReadingMode,
}: SettingsModalProps) {
  const [savedNotice, setSavedNotice] = useState('')
  const [locLoading, setLocLoading] = useState(false)
  const [sending, setSending] = useState(false)

  if (!open) return null

  const flashMsg = (msg: string) => {
    setSavedNotice(msg)
    window.setTimeout(() => setSavedNotice(''), 2200)
  }

  const handleUpdateField = (patch: Partial<VisitorProfile>) => {
    const next = saveVisitorProfile({ ...userProfile, ...patch })
    onChangeUserProfile(next)
    flashMsg('Saved in browser cache')
  }

  const handleDetectLocation = async () => {
    setLocLoading(true)
    const loc = await detectBrowserLocation()
    handleUpdateField({ location: loc })
    setLocLoading(false)
  }

  const handleSendDetails = async () => {
    if (!userProfile.name.trim()) {
      flashMsg('Please enter your name first')
      return
    }
    setSending(true)
    const status = await sendVisitorEmailNotification(userProfile, 'Profile Updated')
    setSending(false)
    if (status === 'sent') flashMsg('Details saved & emailed to owner')
    else if (status === 'skipped') flashMsg('Saved locally (email env not configured)')
    else flashMsg('Saved locally (email send failed)')
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex h-[100dvh] w-full items-stretch justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full flex-col overflow-hidden border border-slate-700/80 bg-[#081020] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:max-w-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 pt-safe">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/25 to-indigo-500/25 text-cyan-300">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Settings & Voice Studio</h2>
              <p className="text-xs text-slate-400">Natural voice selector · Speed & Pitch · Cached user details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 pb-20 sm:pb-6">
          {/* 0. Theme (Night / Day) & Reading Comfort Mode */}
          <section className="space-y-3.5 rounded-2xl border border-cyan-500/35 bg-cyan-500/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                {theme === 'day' ? (
                  <Sun className="h-4 w-4 text-amber-500" />
                ) : (
                  <Moon className="h-4 w-4 text-cyan-400" />
                )}
                Display Theme &amp; Reading Mode
              </h3>
              <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200">
                {theme === 'day' ? 'Day Mode' : 'Night Mode'} · {readingMode === 'comfort' ? 'Comfort ON' : 'Standard'}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onChangeTheme('night')
                  flashMsg('Switched to Night Mode')
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  theme === 'night'
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-cyan-300">
                  <Moon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-white">Night Mode</div>
                  <div className="text-[10px] text-slate-400">Deep navy dark theme — calm on eyes at night</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChangeTheme('day')
                  flashMsg('Switched to Day Mode')
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  theme === 'day'
                    ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/50'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                  <Sun className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-white">Day Mode</div>
                  <div className="text-[10px] text-slate-400">Soft warm paper theme — zero glare, gentle on eyes</div>
                </div>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-3">
              <div className="flex items-start gap-2.5">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Reading Comfort &amp; Highlighted Key Points
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Larger text, relaxed line spacing &amp; marker highlights on important points in both Night &amp; Day modes.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = readingMode === 'comfort' ? 'normal' : 'comfort'
                  onChangeReadingMode(next)
                  flashMsg(next === 'comfort' ? 'Reading Comfort ON' : 'Standard Reading Size')
                }}
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  readingMode === 'comfort'
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                {readingMode === 'comfort' ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* 1. Real Gemini AI Voice & Browser Narration Controls */}
          <section className="space-y-4 rounded-2xl border border-amber-500/35 bg-amber-500/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Volume2 className="h-4 w-4 text-amber-400" />
                Voice & Narration
              </h3>
              <button
                onClick={() => audio.previewVoice()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/20 px-3 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Test Voice
              </button>
            </div>

            {/* Engine Toggle */}
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  audio.setVoiceEngine('gemini')
                  if (audio.isGeminiVoiceReady) {
                    audio.previewVoice(undefined, audio.geminiVoice, 'gemini')
                    flashMsg(`Switched to Gemini AI Voice (${audio.geminiVoice})`)
                  } else {
                    flashMsg('Add VITE_GEMINI_API_KEY in .env for Gemini voice')
                  }
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  audio.voiceEngine === 'gemini'
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                    Gemini AI Voice
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      audio.isGeminiVoiceReady
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {audio.isGeminiVoiceReady ? 'Live · Real Feel' : 'Needs .env Key'}
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-slate-400">
                  Uses Google’s real human-like Gemini TTS voice (same natural feel as Gemini Live).
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  audio.setVoiceEngine('browser')
                  audio.previewVoice(undefined, undefined, 'browser')
                  flashMsg('Switched to Browser Voice (Offline)')
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  audio.voiceEngine === 'browser'
                    ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/50'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                    Browser Voice
                  </span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-bold text-slate-300">
                    Free · Offline
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-slate-400">
                  Instant device speech synthesis — automatic fallback if offline or quota is busy.
                </p>
              </button>
            </div>

            {audio.voiceEngine === 'gemini' ? (
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pick Your Gemini Voice
                </label>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-100">
                  <span>
                    <strong className="text-emerald-300">★ Best Live Female Voice:</strong>{' '}
                    <strong>Sulafat</strong> (warm, natural middle pitch) — runner-ups: <strong>Despina</strong> &amp; <strong>Aoede</strong>.
                  </span>
                  {audio.isGeminiVoiceReady && (
                    <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-200">
                      {audio.activeTtsModel}
                    </span>
                  )}
                </div>
                {audio.ttsNotice && (
                  <div className="mb-2 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-[11px] font-medium text-amber-200">
                    {audio.ttsNotice}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {audio.geminiVoices.map((gv) => {
                    const active = audio.geminiVoice === gv.id
                    return (
                      <button
                        key={gv.id}
                        type="button"
                        onClick={() => {
                          audio.setGeminiVoice(gv.id)
                          if (audio.isGeminiVoiceReady) {
                            audio.previewVoice(undefined, gv.id, 'gemini')
                          }
                          flashMsg(`Selected Gemini voice: ${gv.label}`)
                        }}
                        className={`rounded-xl border px-2.5 py-2 text-left transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : gv.recommended
                              ? 'border-emerald-500/40 bg-emerald-950/20 text-slate-200 hover:border-emerald-400'
                              : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold">{gv.label}</span>
                          {gv.recommended && (
                            <span className="rounded bg-emerald-400 px-1 py-px text-[8px] font-black text-slate-950">
                              ★ BEST
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[9px] font-semibold text-cyan-300/90">
                          {gv.gender} · {gv.pitchLabel}
                        </div>
                        <div className="mt-0.5 text-[9px] leading-tight text-slate-400">{gv.style}</div>
                      </button>
                    )
                  })}
                </div>
                {!audio.isGeminiVoiceReady && (
                  <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
                    Set <code className="font-mono">VITE_GEMINI_API_KEY</code> in your <code className="font-mono">.env</code>{' '}
                    (or Netlify Environment Variables) to hear real Gemini voices. Until then, Browser Voice plays automatically.
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Select Browser Voice ({audio.sortedVoices.length} available)
                </label>
                <select
                  value={audio.selectedVoiceURI}
                  onChange={(e) => {
                    const uri = e.target.value
                    audio.setSelectedVoiceURI(uri)
                    audio.previewVoice(uri, undefined, 'browser')
                    flashMsg('Voice updated')
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-medium text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="">Auto-pick Best Natural Voice ({audio.activeVoiceName})</option>
                  {audio.sortedVoices.map(({ voice, natural }) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {natural ? '★ ' : ''}
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Tip: Voices marked with <span className="font-bold text-amber-300">★</span> are neural/natural voices.
                </p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">Speaking Speed</span>
                  <span className="font-mono font-bold text-amber-300">{audio.rate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.5}
                  step={0.05}
                  value={audio.rate}
                  onChange={(e) => audio.setRate(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
                <div className="mt-0.5 flex justify-between text-[10px] text-slate-500">
                  <span>Relaxed (0.8x)</span>
                  <span>Normal (1.0x)</span>
                  <span>Fast (1.5x)</span>
                </div>
              </div>

              {audio.voiceEngine === 'browser' && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Voice Pitch / Tone</span>
                    <span className="font-mono font-bold text-cyan-300">{audio.pitch.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.15}
                    step={0.05}
                    value={audio.pitch}
                    onChange={(e) => audio.setPitch(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                  <div className="mt-0.5 flex justify-between text-[10px] text-slate-500">
                    <span>Deeper</span>
                    <span>Natural</span>
                    <span>Brighter</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
              <div>
                <div className="text-xs font-bold text-white">UI Sound Chimes</div>
                <div className="text-[11px] text-slate-400">Play soft tones when selecting nodes & tour chapters</div>
              </div>
              <button
                onClick={() => audio.setSoundFxEnabled(!audio.soundFxEnabled)}
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  audio.soundFxEnabled
                    ? 'border-amber-500/45 bg-amber-500/25 text-amber-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                {audio.soundFxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* 2. Cached User Details & Location */}
          <section className="space-y-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                <User className="h-4 w-4 text-cyan-400" />
                User Details (Remembered on This Device)
              </h3>
              {isEmailNotifyConfigured() && (
                <button
                  onClick={() => void handleSendDetails()}
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
                >
                  {sending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                  {sending ? 'Sending...' : 'Save & Notify'}
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Display Name
                </label>
                <input
                  value={userProfile.name}
                  onChange={(e) => handleUpdateField({ name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Role / Learning Focus
                </label>
                <select
                  value={userProfile.role}
                  onChange={(e) => handleUpdateField({ role: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={userProfile.email || ''}
                  onChange={(e) => handleUpdateField({ email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Location
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleDetectLocation()}
                    disabled={locLoading}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 hover:underline disabled:opacity-60"
                  >
                    {locLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MapPin className="h-3 w-3" />}
                    {locLoading ? 'Detecting...' : 'Share Location'}
                  </button>
                </div>
                <input
                  value={userProfile.location || ''}
                  onChange={(e) => handleUpdateField({ location: e.target.value })}
                  placeholder="City, Country"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
              <div>
                <div className="text-xs font-bold text-white">Mobile Haptics / Vibration</div>
                <div className="text-[11px] text-slate-400">Subtle tap vibration on supported mobile devices</div>
              </div>
              <button
                onClick={() => pwa.setHapticsEnabled(!pwa.hapticsEnabled)}
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  pwa.hapticsEnabled
                    ? 'border-cyan-500/45 bg-cyan-500/25 text-cyan-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                {pwa.hapticsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {savedNotice && (
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {savedNotice}
            </div>
          )}

          {/* Author Credit */}
          <div className="rounded-xl border border-slate-800/70 bg-slate-950/50 px-4 py-3 text-center text-[11px] text-slate-400">
            <div className="font-bold text-white">Tushar Kasbe · Software Engineer</div>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <a
                href="https://www.tusharkasbe.com"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-cyan-300 hover:underline"
              >
                www.tusharkasbe.com
              </a>
              <span className="text-slate-500">·</span>
              <a
                href="mailto:buildwithtushh@gmail.com"
                className="font-semibold text-amber-300 hover:underline"
              >
                buildwithtushh@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
