import { useEffect, useState } from 'react'
import {
  Award,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react'
import { QUIZ_QUESTIONS } from '../data/quizData'
import type { GeminiMode } from '../hooks/useGemini'
import type { AudioState } from '../hooks/useSpeechNarrator'
import { MarkdownBlock } from './MarkdownBlock'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode: GeminiMode
  isLive?: boolean
}

interface GeminiStudioViewProps {
  audio: AudioState
  gemini: {
    apiKey: string
    model: string
    isConfigured: boolean
    isLoading: boolean
    error: string | null
    setApiKey: (key: string) => void
    setModel: (model: string) => void
    generate: (prompt: string, mode: GeminiMode, extraContext?: string) => Promise<{ text: string; isLive: boolean }>
  }
  pendingPrompt: { prompt: string; context: string; id: number } | null
  onClearPending: () => void
}

const MODE_TABS: { id: GeminiMode; label: string; desc: string }[] = [
  { id: 'tutor', label: 'Architecture Tutor', desc: 'Explain nodes, flows & ports' },
  { id: 'interview', label: 'Interview Coach', desc: 'Bank CBDC product Q&A' },
  { id: 'runbook', label: 'CR / Firewall Runbook', desc: 'Generate tables & SOPs' },
  { id: 'quiz', label: 'AI Drill Generator', desc: 'Fresh custom MCQs' },
]

const STARTERS: Record<GeminiMode, string[]> = {
  tutor: [
    'Explain DTSP vs RTSP with a simple banking analogy',
    'List every NPCI ↔ Bank port and why each one exists',
    'Explain all MariaDB, KeyDB & RabbitMQ exceptions in OpenShift',
    'How does FeedToken API differ from FeedToken Stream?',
  ],
  interview: [
    'How would you explain CBDC 4-way reconciliation to a DGM/GM?',
    'What are the biggest risks in taking a CBDC pilot from UAT to Production?',
    'How does PR/DR failover work for Hyperledger Fabric & MariaDB without Galera?',
  ],
  runbook: [
    'Generate a Firewall Whitelisting CR table for Network & ISD teams',
    'Draft a UAT sign-off checklist covering Load, P2P, QR, Redeem & DR',
    'Write an OpenShift Day-1 deployment checklist for RHEL 8.5 + CRI-O',
  ],
  quiz: [
    'Quiz me on Ports 30000–30028 and RTSP 443/7443',
    'Quiz me on SRS Section 2 Exceptions & Workarounds',
    'Quiz me on DC PROD vs DR vs UAT sizing & SAN tiers',
  ],
}

export function GeminiStudioView({ audio, gemini, pendingPrompt, onClearPending }: GeminiStudioViewProps) {
  const [section, setSection] = useState<'ai' | 'offline-quiz'>('ai')
  const [mode, setMode] = useState<GeminiMode>('tutor')
  const [input, setInput] = useState('')
  const [keyInput, setKeyInput] = useState(gemini.apiKey)
  const [showKeyBox, setShowKeyBox] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      mode: 'tutor',
      isLive: false,
      content:
        '### Welcome to your CBDC Gemini AI Studio!\n\nI am pre-loaded with the entire **CBDC SRS v1.4**, **On-Premise Node Architecture**, **RTSP ↔ DTSP flows**, **Port Connectivity Matrix**, and **OpenShift Exceptions**.\n\n- Ask anything below or click any quick starter prompt!\n- Works immediately in **Offline SRS Mode**, or paste your **Google Gemini API Key** to enable live **Gemini 2.5 Flash / Pro** reasoning.\n- Click **Speak** on any answer to hear audio narration.',
    },
  ])

  // Offline Quiz State
  const [qIdx, setQIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [answeredCount, setAnsweredCount] = useState(0)

  const handleSend = async (promptText: string, extraContext?: string) => {
    const trimmed = promptText.trim()
    if (!trimmed || gemini.isLoading) return
    setSection('ai')
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      mode,
      content: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')

    const result = await gemini.generate(trimmed, mode, extraContext)
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        mode,
        isLive: result.isLive,
        content: result.text,
      },
    ])
    audio.playChime(result.isLive ? 720 : 540)
  }

  // Handle cross-view "Ask Gemini" triggers
  useEffect(() => {
    if (!pendingPrompt) return
    const { prompt, context } = pendingPrompt
    queueMicrotask(() => {
      setMode('tutor')
      setSection('ai')
      void handleSend(prompt, context)
      onClearPending()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt?.id])

  const startVoiceInput = () => {
    const SR =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition
    if (!SR) {
      alert('Voice input is not supported in this browser. Please use Chrome or Edge.')
      return
    }
    const recognition = new SR()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
    }
    recognition.start()
  }

  const currentQ = QUIZ_QUESTIONS[qIdx]
  const pickOption = (idx: number) => {
    if (selectedOpt !== null) return
    setSelectedOpt(idx)
    setAnsweredCount((c) => c + 1)
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1)
      audio.playChime(760)
    } else {
      audio.playChime(320)
    }
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Top Bar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSection('ai')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              section === 'ai'
                ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Gemini AI Tutor & Generator
          </button>
          <button
            onClick={() => setSection('offline-quiz')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              section === 'offline-quiz'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            18-MCQ Mastery Quiz
          </button>
        </div>

        <button
          onClick={() => setShowKeyBox((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            gemini.isConfigured
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
          }`}
        >
          <KeyRound className="h-3.5 w-3.5" />
          {gemini.isConfigured ? `Live: ${gemini.model}` : 'Add Gemini API Key'}
        </button>
      </div>

      {/* API Key Settings Drawer */}
      {showKeyBox && (
        <div className="glass-card rounded-2xl border-indigo-500/40 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-slate-200">
                Google Gemini API Key (stored locally in your browser only)
              </label>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-200">Model</label>
              <select
                value={gemini.model}
                onChange={(e) => gemini.setModel(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Fast)</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (Deep)</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  gemini.setApiKey(keyInput)
                  setShowKeyBox(false)
                }}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Save Key
              </button>
              {gemini.isConfigured && (
                <button
                  onClick={() => {
                    setKeyInput('')
                    gemini.setApiKey('')
                  }}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Get a free key at Google AI Studio (`aistudio.google.com`). Your key never leaves your browser except direct HTTPS requests to Google Gemini.
          </p>
        </div>
      )}

      {/* SECTION 1: GEMINI CHAT */}
      {section === 'ai' && (
        <div className="grid gap-4 xl:grid-cols-12">
          {/* Left: Mode & Starters */}
          <div className="space-y-3 xl:col-span-4">
            <div className="glass-card rounded-2xl p-4">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">AI Mode</div>
              <div className="space-y-1.5">
                {MODE_TABS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
                      mode === m.id
                        ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] opacity-80">{m.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Quick Prompts</div>
              <div className="space-y-1.5">
                {STARTERS[mode].map((s) => (
                  <button
                    key={s}
                    onClick={() => void handleSend(s)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    “{s}”
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Chat Area */}
          <div className="glass-card flex h-[calc(100vh-220px)] min-h-[520px] flex-col overflow-hidden rounded-2xl xl:col-span-8">
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl p-3.5 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-xs font-medium text-white'
                        : 'border border-slate-700/70 bg-slate-900/90 text-slate-200'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <>
                        <div className="mb-2 flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase text-indigo-300">
                            <Sparkles className="h-3 w-3" />
                            {msg.isLive ? `Gemini Live (${gemini.model})` : 'SRS Knowledge Assistant'}
                          </span>
                          <button
                            onClick={() => audio.speak('AI Tutor Explanation', msg.content)}
                            className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/25"
                          >
                            <Volume2 className="h-3 w-3" />
                            Speak
                          </button>
                        </div>
                        <MarkdownBlock content={msg.content} />
                      </>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
              {gemini.isLoading && (
                <div className="flex items-center gap-2 text-xs text-cyan-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking with CBDC SRS v1.4 context...
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void handleSend(input)
              }}
              className="flex items-center gap-2 border-t border-slate-800 bg-slate-950/70 p-3"
            >
              <button
                type="button"
                onClick={startVoiceInput}
                className={`rounded-xl border p-2.5 transition ${
                  isListening
                    ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500'
                }`}
                title="Voice input (Chrome/Edge)"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask anything in ${mode} mode (e.g., "Explain ports 30000 to 30028")...`}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={gemini.isLoading || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 2: 18-MCQ OFFLINE QUIZ */}
      {section === 'offline-quiz' && (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-bold text-white">CBDC · DTSP · RTSP · SRS Mastery Quiz</h3>
              <p className="text-xs text-slate-400">Question {qIdx + 1} of {QUIZ_QUESTIONS.length} · Topic: {currentQ.topic}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-emerald-500/20 px-3 py-1.5 font-mono text-xs font-bold text-emerald-300">
                Score: {score} / {answeredCount}
              </span>
              <button
                onClick={() => {
                  setQIdx(0)
                  setSelectedOpt(null)
                  setScore(0)
                  setAnsweredCount(0)
                }}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:border-cyan-500"
                title="Restart Quiz"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-base font-bold leading-snug text-white">{currentQ.question}</h4>
              <button
                onClick={() => audio.speak(`Question ${qIdx + 1}`, currentQ.question)}
                className="shrink-0 rounded-lg border border-amber-500/40 bg-amber-500/15 p-2 text-amber-300 hover:bg-amber-500/25"
                title="Read question aloud"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx
                const isCorrect = idx === currentQ.correctIndex
                let style = 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-500/60'
                if (selectedOpt !== null) {
                  if (isCorrect) style = 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                  else if (isSelected) style = 'border-rose-500 bg-rose-500/15 text-rose-200'
                  else style = 'border-slate-800 bg-slate-950/50 text-slate-500'
                }
                return (
                  <button
                    key={opt}
                    onClick={() => pickOption(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-xs font-medium transition ${style}`}
                  >
                    <span>
                      <strong className="mr-2 font-mono">{String.fromCharCode(65 + idx)}.</strong>
                      {opt}
                    </span>
                    {selectedOpt !== null && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                    {selectedOpt !== null && isSelected && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-400" />}
                  </button>
                )
              })}
            </div>

            {selectedOpt !== null && (
              <div className="mt-5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs leading-relaxed text-slate-200">
                <div className="mb-1 font-bold text-cyan-300">Explanation:</div>
                {currentQ.explanation}
              </div>
            )}

            <div className="mt-5 flex justify-between">
              <button
                onClick={() => {
                  setQIdx((i) => Math.max(0, i - 1))
                  setSelectedOpt(null)
                }}
                disabled={qIdx === 0}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => {
                  setQIdx((i) => (i + 1) % QUIZ_QUESTIONS.length)
                  setSelectedOpt(null)
                }}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-bold text-white"
              >
                {qIdx + 1 === QUIZ_QUESTIONS.length ? 'Restart Loop' : 'Next Question'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  onresult: ((event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null
  start: () => void
}
