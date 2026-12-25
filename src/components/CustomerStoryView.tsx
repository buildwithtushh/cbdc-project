import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowDown,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  Lock,
  MessageSquareQuote,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
} from 'lucide-react'
import {
  FULL_STACK_LAYERS,
  INTERVIEW_QA,
  ONBOARDING_SIM_STEPS,
  RBI_BANK_ISSUANCE_STEPS,
} from '../data/customerStoryData'
import type { AudioState } from '../hooks/useSpeechNarrator'
import type { ViewId } from '../types/cbdc'
import { RBIConceptSection } from './RBIConceptSection'

const PITCH_60S =
  'CBDC (e₹) is India’s sovereign digital legal tender issued by the RBI under a two-tier model. First, a bank converts cash from its RTGS account at RBI into serial-numbered e₹ tokens held inside its sovereign vault on NPCI’s Hyperledger Fabric 2.3 network. Inside the bank, we run two identical RedHat OpenShift nodes—PR and DR, each with 268 vCPUs and 1,456 GB RAM—housing our DTSP (ICA, Peers 0–4, TPU Wallet API, MariaDB, KeyDB, Kafka, RabbitMQ, and Luna HSM) alongside RTSP, which orchestrates retail customer wallets and connects to NPCI PSO over ports 443 and 7443. On the customer phone, onboarding uses hardware-backed SIM binding via an encrypted silent SMS to a VMN—no OTP spoofing—while KYC stays off-chain in MariaDB for DPDP privacy. Under NPCI UPI Circular Section 24, CBDC wallet users pay standard UPI QRs using handle @dr<bankname> and a dedicated purpose code (no cash withdrawal, gallery share, or credit top-up). Finally, CBS, RTSP, TPU, Kafka FeedToken Stream, and Fabric Peers reconcile nightly via 4-way reconciliation.'

interface CustomerStoryViewProps {
  audio: AudioState
  onNavigate: (view: ViewId) => void
  onAskGemini: (prompt: string, context: string) => void
}

type StoryTab = 'onboarding' | 'issuance' | 'stack' | 'concepts' | 'interview'

export function CustomerStoryView({ audio, onNavigate, onAskGemini }: CustomerStoryViewProps) {
  const [tab, setTab] = useState<StoryTab>('onboarding')
  const [obIdx, setObIdx] = useState(0)
  const [obAuto, setObAuto] = useState(false)
  const [issIdx, setIssIdx] = useState(0)
  const [copiedPitch, setCopiedPitch] = useState(false)
  const [openQaId, setOpenQaId] = useState<string>(INTERVIEW_QA[0].id)

  const obStep = ONBOARDING_SIM_STEPS[obIdx] || ONBOARDING_SIM_STEPS[0]
  const issStep = RBI_BANK_ISSUANCE_STEPS[issIdx] || RBI_BANK_ISSUANCE_STEPS[0]

  useEffect(() => {
    if (!obAuto || tab !== 'onboarding') return
    const timer = window.setInterval(() => {
      setObIdx((prev) => {
        if (prev + 1 >= ONBOARDING_SIM_STEPS.length) {
          setObAuto(false)
          return prev
        }
        return prev + 1
      })
    }, 4500)
    return () => window.clearInterval(timer)
  }, [obAuto, tab])

  const copyPitch = () => {
    navigator.clipboard.writeText(PITCH_60S)
    setCopiedPitch(true)
    setTimeout(() => setCopiedPitch(false), 1800)
  }

  return (
    <div className="space-y-5 pb-24 lg:pb-16">
      {/* Top 4-Part Story Tabs (scrollable on mobile!) */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-2.5 sm:p-3">
        <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto pb-0.5 sm:w-auto sm:flex-wrap">
          {[
            { id: 'onboarding', label: '1. Onboarding & SIM Binding', icon: Smartphone },
            { id: 'issuance', label: '2. Bank e₹ from RBI', icon: Building2 },
            { id: 'stack', label: '3. 5-Layer Map', icon: Layers },
            { id: 'concepts', label: '4. RBI & NPCI Rules', icon: BookOpen },
            { id: 'interview', label: '5. Interview Pitch & Q&A', icon: MessageSquareQuote },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id as StoryTab)
                  setObAuto(false)
                  audio.playChime(540)
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-white shadow-sm'
                    : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-cyan-300" />
                {item.label}
              </button>
            )
          })}
        </div>
        <button
          onClick={() => onNavigate('architecture')}
          className="hidden rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 md:inline-flex"
        >
          Open Node Map →
        </button>
      </div>

      {/* ===================== TAB 1: ONBOARDING & SIM BINDING ===================== */}
      {tab === 'onboarding' && (
        <div className="space-y-5">
          {/* Header Controls */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                Customer App → Telecom SMSC → RTSP → DTSP
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold text-white">
                How Customer Onboarding & Cryptographic SIM Binding Works
              </h2>
              <p className="text-xs text-slate-400">
                Exact 8-step journey from downloading the e₹ app to registering an anonymous wallet on Hyperledger Fabric
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setObIdx((i) => Math.max(0, i - 1))}
                disabled={obIdx === 0}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (!obAuto && obIdx === ONBOARDING_SIM_STEPS.length - 1) setObIdx(0)
                  setObAuto((v) => !v)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2 text-xs font-bold text-white"
              >
                {obAuto ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {obAuto ? 'Pause' : 'Auto-Play'}
              </button>
              <button
                onClick={() => setObIdx((i) => Math.min(ONBOARDING_SIM_STEPS.length - 1, i + 1))}
                disabled={obIdx === ONBOARDING_SIM_STEPS.length - 1}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => audio.speak(`Onboarding Step ${obStep.step}: ${obStep.title}`, obStep.audioScript)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Speak
              </button>
            </div>
          </div>

          {/* Interactive Stepper Bar */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
            {ONBOARDING_SIM_STEPS.map((s, idx) => {
              const active = idx === obIdx
              const done = idx < obIdx
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setObIdx(idx)
                    setObAuto(false)
                    audio.playChime(500 + idx * 35)
                  }}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 shadow-md shadow-cyan-500/10'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                  }`}
                >
                  <div className={`font-mono text-[10px] font-bold ${active ? 'text-cyan-300' : done ? 'text-emerald-300' : 'text-slate-500'}`}>
                    STEP {s.step}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-bold text-white">{s.shortTitle}</div>
                  <div className="truncate text-[9px] text-slate-400">{s.phase}</div>
                </button>
              )
            })}
          </div>

          {/* Main Split: Animated Phone Mockup + Technical Deep Dive */}
          <AnimatePresence mode="wait">
            <motion.div
              key={obStep.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid gap-5 lg:grid-cols-12"
            >
              {/* Left: Live Phone Mockup */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#050b16] p-6 lg:col-span-4">
                <div className="mb-3 text-[11px] font-semibold text-slate-400">
                  What Customer Sees on Phone
                </div>
                <div className="relative w-full max-w-[270px] rounded-[2.2rem] border-[6px] border-slate-700 bg-gradient-to-b from-[#0f1d38] to-[#081020] p-4 shadow-2xl shadow-cyan-500/10">
                  {/* Notch */}
                  <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-slate-900" />
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>SIM 1 · 5G</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300">
                      {obStep.phoneBadge}
                    </span>
                  </div>

                  <div className="mt-4 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 text-xl font-extrabold text-white shadow-lg">
                      e₹
                    </div>
                    <h4 className="mt-3 text-sm font-extrabold text-white">{obStep.phoneScreenTitle}</h4>
                    <div className="mt-0.5 text-[10px] font-semibold text-cyan-300">Step {obStep.step} of 8 · {obStep.phase}</div>
                  </div>

                  <ul className="mt-4 space-y-2 rounded-xl border border-slate-700/70 bg-slate-950/60 p-3 text-[11px] text-slate-200">
                    {obStep.phoneBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2.5 text-center text-xs font-bold text-white shadow-lg">
                    {obStep.phoneCta}
                  </div>
                  <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-slate-700" />
                </div>
              </div>

              {/* Right: Behind-the-Scenes Architecture & SIM Binding Security */}
              <div className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 lg:col-span-8">
                <div className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-cyan-500/20 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                        STEP {obStep.step} · {obStep.phase}
                      </span>
                      <span className="text-[11px] font-mono text-amber-300">{obStep.actorPath}</span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold text-white">{obStep.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{obStep.technicalDetail}</p>
                  </div>

                  {/* Special Callout for Silent SMS SIM Binding */}
                  {obStep.step === 3 && (
                    <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
                      <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        🔐 Why Silent Outbound SMS Beats Plain OTP
                      </div>
                      <div className="grid gap-2 text-xs sm:grid-cols-4">
                        {[
                          { t: '1. App Creates Nonce', d: 'Random challenge + Device PubKey' },
                          { t: '2. Outbound Silent SMS', d: 'Sent from physical SIM to VMN' },
                          { t: '3. SMSC Stamps MSISDN', d: 'Telecom proves real sender number' },
                          { t: '4. Server Verifies Match', d: 'Binds SIM ↔ Phone ↔ KeyDB' },
                        ].map((bx) => (
                          <div key={bx.t} className="rounded-xl border border-amber-500/25 bg-black/30 p-2.5">
                            <div className="font-bold text-white">{bx.t}</div>
                            <div className="mt-0.5 text-[11px] text-amber-100/85">{bx.d}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                      <div className="mb-1 flex items-center gap-1.5 font-bold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        Security Control
                      </div>
                      {obStep.securityCheck}
                    </div>
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-100">
                      <div className="mb-1 flex items-center gap-1.5 font-bold text-rose-300">
                        <AlertTriangle className="h-4 w-4" />
                        If Tampered / SIM Swapped
                      </div>
                      {obStep.ifTampered}
                    </div>
                  </div>

                  <div className="rounded-xl border border-cyan-500/25 bg-[#050a14] p-4">
                    <div className="mb-2.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      <span>Key Verification Checkpoints</span>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 normal-case">
                        Encrypted & Audited
                      </span>
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {obStep.checkpoints.map((cp, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs text-slate-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{cp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    onClick={() =>
                      onAskGemini(
                        `Explain CBDC Onboarding Step ${obStep.step} ("${obStep.title}") in interview-ready detail, especially security edge cases and how bank backend verifies it.`,
                        obStep.technicalDetail,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Practice With Gemini
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* ===================== TAB 2: HOW BANK GETS CBDC FROM RBI ===================== */}
      {tab === 'issuance' && (
        <div className="space-y-5">
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                1:1 Sovereign Backing · Zero Free Money Printed
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold text-white">
                How a Bank Gets CBDC Tokens from RBI (Live Accounting View)
              </h2>
              <p className="text-xs text-slate-400">
                Click through Stage 1 → Stage 6 to watch RBI RTGS reserves convert 1:1 into Bank Vault e₹ tokens and customer wallets!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIssIdx((i) => Math.max(0, i - 1))}
                disabled={issIdx === 0}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs font-bold text-cyan-300">
                Stage {issStep.step} / {RBI_BANK_ISSUANCE_STEPS.length}
              </span>
              <button
                onClick={() => setIssIdx((i) => Math.min(RBI_BANK_ISSUANCE_STEPS.length - 1, i + 1))}
                disabled={issIdx === RBI_BANK_ISSUANCE_STEPS.length - 1}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => audio.speak(`Issuance Stage ${issStep.step}`, issStep.audioScript)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Speak
              </button>
            </div>
          </div>

          {/* Live T-Account Balance Dashboard */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Bank RTGS at RBI', val: `₹${issStep.balances.bankRtgsAtRbiCr} Cr`, sub: 'Central bank reserve', color: 'border-emerald-500/40 text-emerald-300' },
              { label: 'Bank Sovereign Vault', val: `₹${issStep.balances.bankCbdcVaultCr} Cr`, sub: 'VAULT_BANKA_01 (Fabric)', color: 'border-cyan-500/40 text-cyan-300' },
              { label: 'Retail Circulating', val: `₹${issStep.balances.retailCirculatingCr} Cr`, sub: 'In customer wallets', color: 'border-amber-500/40 text-amber-300' },
              { label: 'Customer Savings A/C', val: `₹${issStep.balances.customerSavingsINR.toLocaleString('en-IN')}`, sub: 'Bank CBS liability', color: 'border-blue-500/40 text-blue-300' },
              { label: 'CBS CBDC Pool GL', val: `₹${issStep.balances.cbsPoolGlINR.toLocaleString('en-IN')}`, sub: 'Matches retail e₹ 1:1', color: 'border-indigo-500/40 text-indigo-300' },
              { label: 'Customer e₹ Wallet', val: `₹${issStep.balances.customerWalletINR.toLocaleString('en-IN')}`, sub: 'RBI sovereign legal tender', color: 'border-pink-500/40 text-pink-300' },
            ].map((card) => (
              <div key={card.label} className={`glass-card rounded-2xl border p-3.5 ${card.color}`}>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{card.label}</div>
                <div className="mt-1.5 font-mono text-lg font-extrabold">{card.val}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">{card.sub}</div>
              </div>
            ))}
          </div>

          {/* Active Stage Details */}
          <AnimatePresence mode="wait">
            <motion.div
              key={issStep.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                  STAGE {issStep.step}
                </span>
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                  {issStep.from} → {issStep.to}
                </span>
                <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-200">
                  {issStep.rail}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-white">{issStep.title}</h3>
              <p className="max-w-4xl text-sm leading-relaxed text-slate-300">{issStep.description}</p>
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs text-cyan-100">
                <strong className="text-cyan-300">Accounting & Reconciliation Insight:</strong> {issStep.accountingNote}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Clickable Stage Strip */}
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
            {RBI_BANK_ISSUANCE_STEPS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  setIssIdx(idx)
                  audio.playChime(500 + idx * 45)
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  idx === issIdx
                    ? 'border-emerald-400 bg-emerald-500/15'
                    : idx < issIdx
                      ? 'border-cyan-500/30 bg-cyan-500/5'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                }`}
              >
                <div className="font-mono text-[10px] font-bold text-emerald-300">STAGE {s.step}</div>
                <div className="mt-1 line-clamp-2 text-xs font-bold text-white">{s.title}</div>
                <div className="mt-1 text-[10px] text-slate-400">{s.rail}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 3: FULL 5-LAYER STACK ===================== */}
      {tab === 'stack' && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5">
            <h2 className="text-lg font-extrabold text-white">
              How Phone App ↔ CBS/UPI ↔ RTSP ↔ DTSP ↔ NPCI ↔ RBI All Connect
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Use this 5-layer vertical picture whenever an interviewer asks you to draw the complete CBDC architecture on a whiteboard!
            </p>
          </div>

          <div className="space-y-3">
            {FULL_STACK_LAYERS.map((layer, idx) => (
              <div key={layer.id}>
                <div className={`rounded-2xl border p-5 ${layer.accent}`}>
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="space-y-1.5">
                      <div className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-90">
                        {layer.tier}
                      </div>
                      <h3 className="text-lg font-extrabold text-white">{layer.title}</h3>
                      <p className="text-xs text-slate-300">{layer.subtitle}</p>
                      <p className="text-xs italic text-slate-200/90">“{layer.simpleRole}”</p>
                    </div>
                    <div className="space-y-2 lg:max-w-md lg:text-right">
                      <div className="flex flex-wrap gap-1.5 lg:justify-end">
                        {layer.components.map((c) => (
                          <span key={c} className="rounded-lg bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white">
                            {c}
                          </span>
                        ))}
                      </div>
                      <div className="font-mono text-[11px] text-cyan-200">
                        <Lock className="mr-1 inline h-3 w-3" />
                        {layer.protocolPort}
                      </div>
                    </div>
                  </div>
                </div>
                {idx < FULL_STACK_LAYERS.length - 1 && (
                  <div className="flex items-center justify-center gap-2 py-1.5 text-[11px] font-semibold text-slate-400">
                    <ArrowDown className="h-4 w-4 text-cyan-400" />
                    <span>{layer.talksTo}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 4: RBI CONCEPT & NPCI RULES ===================== */}
      {tab === 'concepts' && (
        <RBIConceptSection audio={audio} onAskGemini={onAskGemini} />
      )}

      {/* ===================== TAB 5: INTERVIEW PITCH & Q&A ===================== */}
      {tab === 'interview' && (
        <div className="space-y-5">
          {/* 60-Second Pitch Script */}
          <div className="glass-card rounded-2xl border-cyan-500/35 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                  Memorize This 60-Second Answer
                </span>
                <h2 className="mt-1.5 text-lg font-extrabold text-white">
                  “Explain How CBDC Works End-to-End” — Interview Pitch Script
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => audio.speak('60-Second CBDC Interview Pitch', PITCH_60S)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen & Rehearse
                </button>
                <button
                  onClick={copyPitch}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500"
                >
                  {copiedPitch ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedPitch ? 'Copied!' : 'Copy Script'}
                </button>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-slate-800 bg-[#050a14] p-4 text-sm leading-relaxed text-slate-200">
              “{PITCH_60S}”
            </p>
          </div>

          {/* Top 8 Follow-Up Q&A */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Top 8 Tough Interviewer Questions & Model Answers
            </h3>
            {INTERVIEW_QA.map((qa, idx) => {
              const isOpen = openQaId === qa.id
              return (
                <div key={qa.id} className="glass-card overflow-hidden rounded-2xl">
                  <button
                    onClick={() => setOpenQaId(isOpen ? '' : qa.id)}
                    className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-slate-800/35"
                  >
                    <div>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                        Q{idx + 1} · {qa.category}
                      </span>
                      <div className="mt-1.5 text-sm font-bold text-white">{qa.question}</div>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-cyan-400">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="space-y-3 border-t border-slate-800 bg-slate-950/50 p-4 text-xs">
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-100">
                        <strong className="text-emerald-300">Crisp 1-Line Answer:</strong> {qa.shortAnswer}
                      </div>
                      <ul className="space-y-1.5 pl-4 text-slate-300 list-disc marker:text-cyan-400">
                        {qa.deepPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={() => audio.speak(`Q${idx + 1}: ${qa.question}`, `${qa.shortAnswer} ${qa.deepPoints.join(' ')}`)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
                        >
                          <Volume2 className="h-3 w-3" />
                          Speak Answer
                        </button>
                        <button
                          onClick={() =>
                            onAskGemini(
                              `Roleplay a senior Banking CBDC interviewer asking: "${qa.question}". Give me feedback criteria and a killer follow-up question.`,
                              qa.shortAnswer,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200"
                        >
                          <Sparkles className="h-3 w-3" />
                          Mock Interview with Gemini
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
