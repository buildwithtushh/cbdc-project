import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  Lightbulb,
  Pause,
  Play,
  QrCode,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react'
import {
  BACKEND_NODE_GUIDE,
  BACKEND_TIERS,
  SIM_FLOWS,
  splitIntoERupeeNotes,
  type BackendNodeId,
  type SimActionId,
  type SimFlowStep,
} from '../data/simulatorFlowsData'
import type { AudioState, AudioTourSegment } from '../hooks/useSpeechNarrator'

interface CBDCSimulatorViewProps {
  audio: AudioState
}

interface TxRecord {
  id: string
  type: SimActionId
  title: string
  amount: number
  time: string
  sign: '+' | '-' | ''
}

const LAYER_STYLE: Record<SimFlowStep['layer'], string> = {
  PHONE: 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200',
  DMZ: 'border-rose-500/45 bg-rose-500/15 text-rose-200',
  RTSP: 'border-amber-500/45 bg-amber-500/15 text-amber-200',
  BANK: 'border-indigo-500/45 bg-indigo-500/15 text-indigo-200',
  DTSP: 'border-fuchsia-500/45 bg-fuchsia-500/15 text-fuchsia-200',
  NPCI: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200',
  DONE: 'border-emerald-400 bg-emerald-500/25 text-emerald-100',
}

const LAYER_SIMPLE_LABEL: Record<SimFlowStep['layer'], string> = {
  PHONE: 'Your Phone',
  DMZ: 'Front Gate',
  RTSP: 'Bank Brain',
  BANK: 'Bank Account',
  DTSP: 'Note Vault',
  NPCI: 'NPCI Umpire',
  DONE: 'Complete!',
}

const RECIPIENTS = [
  { id: 'tea', label: 'Chai Point (Merchant QR)', handle: '@drbank-chai' },
  { id: 'mart', label: 'FreshMart (UPI Interop)', handle: '@drbank-mart' },
  { id: 'friend', label: 'Rohan (Friend P2P)', handle: '@drbank-rohan' },
]

function buildStepVoiceScript(step: SimFlowStep): string {
  const activeNames = step.activeNodes.map((id) => BACKEND_NODE_GUIDE[id].simpleName)
  const workingText =
    activeNames.length > 0
      ? `Working right now: ${activeNames.join(', ')}.`
      : ''
  return `Step ${step.step}. ${step.friendlyTitle}. ${step.story} ${step.analogy} ${workingText}`
}

function buildFlowTourSegments(flowId: SimActionId): AudioTourSegment[] {
  return SIM_FLOWS[flowId].steps.map((s) => ({
    id: `sim-${flowId}-${s.id}`,
    title: `Step ${s.step}: ${s.friendlyTitle}`,
    text: buildStepVoiceScript(s),
  }))
}

export function CBDCSimulatorView({ audio }: CBDCSimulatorViewProps) {
  // Wallet & account state
  const [onboarded, setOnboarded] = useState(false)
  const [onboardStep, setOnboardStep] = useState<1 | 2 | 3>(1)
  const [simSlot, setSimSlot] = useState<'SIM 1' | 'SIM 2'>('SIM 1')
  const [cardLast6, setCardLast6] = useState('482910')
  const [walletPin, setWalletPin] = useState('123456')

  const [bankBalance, setBankBalance] = useState(10000)
  const [walletBalance, setWalletBalance] = useState(0)
  const [merchantBalance, setMerchantBalance] = useState(0)
  const [history, setHistory] = useState<TxRecord[]>([])

  // Phone UI action state
  const [phoneTab, setPhoneTab] = useState<'home' | 'load' | 'send' | 'receive' | 'redeem'>('home')
  const [amount, setAmount] = useState(500)
  const [recipientIdx, setRecipientIdx] = useState(0)
  const [toast, setToast] = useState('')

  // Animated flow video player state
  const [activeFlowId, setActiveFlowId] = useState<SimActionId>('onboard')
  const [manualStepIdx, setStepIdx] = useState(0)
  const [manualPlaying, setIsPlayingFlow] = useState(false)
  const [flowSpeed, setFlowSpeed] = useState<number>(0.7)
  const [voiceOn, setVoiceOn] = useState(false)
  const [simpleMode, setSimpleMode] = useState(true)
  const [selectedNodeId, setSelectedNodeId] = useState<BackendNodeId | null>(null)
  const [isVoiceTour, setIsVoiceTour] = useState(false)
  const [mobilePane, setMobilePane] = useState<'phone' | 'flow'>('phone')

  const activeFlow = SIM_FLOWS[activeFlowId]
  const voiceStepIdx = useMemo(() => {
    if (!isVoiceTour || !audio.activeSegmentId) return -1
    const prefix = `sim-${activeFlowId}-`
    if (!audio.activeSegmentId.startsWith(prefix)) return -1
    const stepPart = audio.activeSegmentId.slice(prefix.length)
    return activeFlow.steps.findIndex((s) => s.id === stepPart)
  }, [isVoiceTour, audio.activeSegmentId, activeFlowId, activeFlow.steps])

  const isPlayingFlow = isVoiceTour ? audio.isPlaying || audio.isPaused : manualPlaying
  const stepIdx =
    isVoiceTour && voiceStepIdx >= 0
      ? voiceStepIdx
      : isVoiceTour && !audio.isPlaying && !audio.isPaused
        ? activeFlow.steps.length - 1
        : manualStepIdx
  const currentStep = activeFlow.steps[stepIdx] || activeFlow.steps[0]
  const notes = useMemo(() => splitIntoERupeeNotes(walletBalance), [walletBalance])

  const activeNodeSet = useMemo(() => new Set<BackendNodeId>(currentStep.activeNodes), [currentStep])
  const visitedNodeSet = useMemo(() => {
    const s = new Set<BackendNodeId>()
    for (let i = 0; i < stepIdx; i++) {
      activeFlow.steps[i]?.activeNodes.forEach((n) => s.add(n))
    }
    return s
  }, [activeFlow, stepIdx])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2600)
  }

  const pushTx = (type: SimActionId, title: string, amt: number, sign: '+' | '-' | '') => {
    setHistory((prev) => [
      {
        id: `tx-${Date.now()}`,
        type,
        title,
        amount: amt,
        sign,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 7),
    ])
  }

  const stopPlayback = useCallback(() => {
    if (voiceStepIdx >= 0) setStepIdx(voiceStepIdx)
    setIsVoiceTour(false)
    setIsPlayingFlow(false)
    audio.stop()
  }, [audio, voiceStepIdx])

  const startVoiceTour = useCallback(
    (flowId: SimActionId, startIdx: number) => {
      const segments = buildFlowTourSegments(flowId)
      setActiveFlowId(flowId)
      setStepIdx(startIdx)
      setIsVoiceTour(true)
      setIsPlayingFlow(false)
      audio.playTour(SIM_FLOWS[flowId].simpleLabel, segments, startIdx, 1100)
    },
    [audio],
  )

  const launchFlowVideo = (flowId: SimActionId) => {
    setSelectedNodeId(null)
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      setMobilePane('flow')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    if (voiceOn) {
      startVoiceTour(flowId, 0)
    } else {
      setIsVoiceTour(false)
      setActiveFlowId(flowId)
      setStepIdx(0)
      setIsPlayingFlow(true)
      audio.playChime(580)
    }
  }

  const speakSingleStep = useCallback(
    (step: SimFlowStep) => {
      setIsVoiceTour(false)
      audio.speak(`Step ${step.step}: ${step.friendlyTitle}`, buildStepVoiceScript(step))
    },
    [audio],
  )

  const speakComponentGuide = useCallback(
    (nodeId: BackendNodeId) => {
      const g = BACKEND_NODE_GUIDE[nodeId]
      setIsVoiceTour(false)
      audio.speak(g.simpleName, `${g.simpleName}. ${g.analogy} ${g.job} ${g.whyNeeded}`)
    },
    [audio],
  )

  // Gentle reading-speed auto-advance ONLY when Voice is OFF
  useEffect(() => {
    if (!isPlayingFlow || voiceOn) return
    const msBySpeed: Record<number, number> = {
      0.5: 7500,
      0.7: 5500,
      1: 4000,
      1.5: 2600,
      2: 1600,
    }
    const ms = msBySpeed[flowSpeed] ?? Math.round(4200 / flowSpeed)
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= activeFlow.steps.length) {
          setIsPlayingFlow(false)
          audio.playChime(780)
          return prev
        }
        const nextIdx = prev + 1
        audio.playChime(500 + nextIdx * 28)
        return nextIdx
      })
    }, ms)
    return () => window.clearTimeout(timer)
  }, [isPlayingFlow, stepIdx, activeFlow, flowSpeed, voiceOn, audio])

  const completeOnboarding = () => {
    setOnboarded(true)
    setOnboardStep(3)
    setPhoneTab('home')
    pushTx('onboard', `Wallet Activated (${simSlot} VMN)`, 0, '')
    showToast('e₹ Wallet Activated & SIM-Bound!')
    launchFlowVideo('onboard')
  }

  const quickDemoStart = () => {
    setOnboarded(true)
    setBankBalance(9000)
    setWalletBalance(1000)
    setMerchantBalance(0)
    setPhoneTab('home')
    setHistory([
      { id: 'demo-2', type: 'load', title: 'Loaded e₹ from Bank A/C', amount: 1000, sign: '+', time: 'Now' },
      { id: 'demo-1', type: 'onboard', title: 'Wallet Activated (SIM 1 VMN)', amount: 0, sign: '', time: 'Now' },
    ])
    showToast('Demo wallet loaded with ₹1,000!')
    launchFlowVideo('load')
  }

  const handleLoad = () => {
    const val = Math.floor(amount)
    if (val <= 0 || val > bankBalance) {
      showToast('Enter a valid amount within Bank A/C balance')
      return
    }
    setBankBalance((b) => b - val)
    setWalletBalance((w) => w + val)
    setPhoneTab('home')
    pushTx('load', 'Loaded from Bank A/C', val, '+')
    showToast(`Loaded ₹${val} into e₹ Wallet!`)
    launchFlowVideo('load')
  }

  const handleSend = () => {
    const val = Math.floor(amount)
    if (val <= 0 || val > walletBalance) {
      showToast('Not enough e₹ in wallet — Load money first!')
      return
    }
    const r = RECIPIENTS[recipientIdx]
    setWalletBalance((w) => w - val)
    setMerchantBalance((m) => m + val)
    setPhoneTab('home')
    pushTx('send', `Paid ${r.label.split(' (')[0]}`, val, '-')
    showToast(`Paid ₹${val} to ${r.label.split(' (')[0]}!`)
    launchFlowVideo('send')
  }

  const handleReceive = () => {
    const val = Math.floor(amount)
    if (val <= 0) return
    setWalletBalance((w) => w + val)
    setPhoneTab('home')
    pushTx('receive', 'Received e₹ Instant Credit', val, '+')
    showToast(`Received ₹${val} e₹!`)
    launchFlowVideo('receive')
  }

  const handleRedeem = () => {
    const val = Math.floor(amount)
    if (val <= 0 || val > walletBalance) {
      showToast('Not enough e₹ to redeem')
      return
    }
    setWalletBalance((w) => w - val)
    setBankBalance((b) => b + val)
    setPhoneTab('home')
    pushTx('redeem', 'Redeemed to Bank A/C', val, '-')
    showToast(`Redeemed ₹${val} back to Bank A/C!`)
    launchFlowVideo('redeem')
  }

  const handleReset = () => {
    setOnboarded(false)
    setOnboardStep(1)
    setBankBalance(10000)
    setWalletBalance(0)
    setMerchantBalance(0)
    setHistory([])
    setPhoneTab('home')
    setAmount(500)
    setActiveFlowId('onboard')
    setStepIdx(0)
    setSelectedNodeId(null)
    setMobilePane('phone')
    stopPlayback()
    showToast('Simulator reset')
  }

  const progressPct = ((stepIdx + 1) / activeFlow.steps.length) * 100

  return (
    <div className="min-w-0 space-y-4 pb-24 sm:space-y-5 sm:pb-20">
      {/* Live Top T-Account Ledger Ribbon */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Live e₹ Wallet + Backend Flow
            </div>
            <h2 className="mt-1 text-sm font-extrabold leading-snug text-white sm:text-lg">
              Try the e₹ Wallet Like a Real Customer &amp; Watch Every Server Light Up
            </h2>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-rose-500/40 hover:text-rose-200"
            title="Reset simulator"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="min-w-0 rounded-xl border border-slate-700 bg-slate-900/90 px-2.5 py-2 sm:px-3">
            <div className="truncate text-[9px] font-bold uppercase text-slate-400">Savings A/C</div>
            <div className="mt-0.5 truncate font-mono text-xs font-extrabold text-white sm:text-sm">
              ₹{bankBalance.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="min-w-0 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-2 sm:px-3">
            <div className="truncate text-[9px] font-bold uppercase text-cyan-300">e₹ Wallet</div>
            <div className="mt-0.5 truncate font-mono text-xs font-extrabold text-cyan-200 sm:text-sm">
              ₹{walletBalance.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="min-w-0 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-2 sm:px-3">
            <div className="truncate text-[9px] font-bold uppercase text-emerald-300">Paid Out</div>
            <div className="mt-0.5 truncate font-mono text-xs font-extrabold text-emerald-200 sm:text-sm">
              ₹{merchantBalance.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Quick Pane Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/90 p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('phone')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            mobilePane === 'phone'
              ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800/70'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          e₹ Wallet App
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('flow')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            mobilePane === 'flow'
              ? 'bg-gradient-to-r from-amber-500 to-cyan-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800/70'
          }`}
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Flow ({stepIdx + 1}/{activeFlow.steps.length})
        </button>
      </div>

      {/* Main Split View: Realistic Phone (Left) + Animated Video Flow (Right) */}
      <div className="grid min-w-0 gap-4 sm:gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        {/* ================= LEFT: REALISTIC e₹ PHONE SIMULATOR ================= */}
        <div
          className={`mx-auto w-full min-w-0 max-w-[420px] xl:max-w-[360px] ${
            mobilePane === 'flow' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#050b16] shadow-xl sm:rounded-[2.6rem] sm:border-[6px] sm:shadow-2xl sm:shadow-cyan-500/15">
            {/* Phone Notch Status Bar (desktop/tablet frame only) */}
            <div className="hidden items-center justify-between bg-[#071226] px-6 pt-3 pb-2 text-[10px] font-bold text-slate-300 sm:flex">
              <span>9:41</span>
              <span className="h-4 w-20 rounded-full bg-black" />
              <span>5G · 98%</span>
            </div>

            {/* App Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#071226] px-3.5 py-3 sm:px-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 text-sm font-extrabold text-white">
                  e₹
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-white">Digital Rupee · Bank A</div>
                  <div className="truncate text-[10px] text-emerald-300">
                    {onboarded ? `SIM-Bound (${simSlot})` : 'Setup Required'}
                  </div>
                </div>
              </div>
              {!onboarded && (
                <button
                  type="button"
                  onClick={quickDemoStart}
                  className="shrink-0 rounded-lg bg-cyan-500/20 px-2.5 py-1.5 text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/30"
                >
                  Quick ₹1k
                </button>
              )}
            </div>

            {/* Toast Inside Phone */}
            {toast && (
              <div className="mx-3 mt-2 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-center text-[11px] font-bold text-emerald-100">
                {toast}
              </div>
            )}

            {/* Phone Screen Body */}
            <div className="min-h-0 space-y-3.5 p-3.5 sm:min-h-[500px] sm:p-4">
              {!onboarded ? (
                /* ---- Onboarding Wizard inside Phone ---- */
                <div className="space-y-4">
                  <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/60 to-slate-900 p-4 text-center">
                    <Smartphone className="mx-auto h-7 w-7 text-cyan-300" />
                    <h3 className="mt-2 text-sm font-extrabold text-white">Activate Your e₹ Wallet</h3>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Step {onboardStep} of 2 · Real bank onboarding with silent SIM binding
                    </p>
                  </div>

                  {onboardStep === 1 ? (
                    <div className="space-y-3">
                      <div className="text-[11px] font-bold uppercase text-slate-400">
                        1. Choose Your Bank-Registered SIM
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(['SIM 1', 'SIM 2'] as const).map((slot) => (
                          <button
                            key={slot}
                            onClick={() => setSimSlot(slot)}
                            className={`rounded-xl border py-3 text-xs font-bold transition ${
                              simSlot === slot
                                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                                : 'border-slate-700 bg-slate-900 text-slate-400'
                            }`}
                          >
                            {slot}
                            <div className="mt-0.5 text-[9px] font-normal text-slate-400">&lt;registered-mobile&gt;</div>
                          </button>
                        ))}
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-[10px] text-slate-300">
                        Your phone will send a <strong>silent encrypted SMS to the bank VMN</strong> to prove this physical SIM belongs to you.
                      </div>
                      <button
                        onClick={() => {
                          setOnboardStep(2)
                          launchFlowVideo('onboard')
                        }}
                        className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-extrabold text-white"
                      >
                        Verify SIM via Silent SMS →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        {simSlot} bound via VMN!
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                          Debit Card Last 6 Digits (Demo)
                        </label>
                        <input
                          value={cardLast6}
                          onChange={(e) => setCardLast6(e.target.value.slice(0, 6))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
                          Set 6-Digit Wallet PIN
                        </label>
                        <input
                          type="password"
                          value={walletPin}
                          onChange={(e) => setWalletPin(e.target.value.slice(0, 6))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white"
                        />
                      </div>
                      <button
                        onClick={completeOnboarding}
                        className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-xs font-extrabold text-slate-950"
                      >
                        Activate My e₹ Wallet!
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* ---- Active e₹ Wallet Home & Action Screens ---- */
                <>
                  {/* Wallet Balance Card */}
                  <div className="rounded-2xl border border-cyan-500/40 bg-gradient-to-br from-cyan-900/60 via-blue-950/80 to-emerald-950/60 p-4 shadow-lg">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-cyan-200">
                      <span className="flex items-center gap-1"><Wallet className="h-3 w-3" /> Retail e₹ Balance</span>
                      <span>@dr&lt;bankname&gt;</span>
                    </div>
                    <div className="mt-1 font-mono text-3xl font-extrabold text-white">
                      ₹{walletBalance.toLocaleString('en-IN')}
                    </div>

                    {/* Visual Digital e₹ UTXO Notes */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {notes.length === 0 ? (
                        <span className="rounded-lg bg-black/35 px-2 py-1 text-[10px] text-slate-300">
                          No notes yet — tap Load!
                        </span>
                      ) : (
                        notes.map((n) => (
                          <span
                            key={n.denom}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-100"
                          >
                            <Banknote className="h-3 w-3" />
                            ₹{n.denom}×{n.count}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* 4 Real Customer Action Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'load' as const, label: 'Load', icon: ArrowDownLeft, cls: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35' },
                      { id: 'send' as const, label: 'Send', icon: Send, cls: 'text-amber-300 bg-amber-500/15 border-amber-500/35' },
                      { id: 'receive' as const, label: 'Receive', icon: QrCode, cls: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/35' },
                      { id: 'redeem' as const, label: 'Redeem', icon: Building2, cls: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-500/35' },
                    ].map((btn) => {
                      const Icon = btn.icon
                      const active = phoneTab === btn.id
                      return (
                        <button
                          key={btn.id}
                          onClick={() => {
                            setPhoneTab(btn.id)
                            setAmount(btn.id === 'send' ? 120 : 500)
                          }}
                          className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[10px] font-bold transition active:scale-95 ${
                            active ? `${btn.cls} ring-2 ring-white/40` : 'border-slate-800 bg-slate-900 text-slate-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {btn.label}
                        </button>
                      )
                    })}
                  </div>

                  {/* Action Form Drawer inside Phone */}
                  {phoneTab !== 'home' && (
                    <div className="space-y-3 rounded-2xl border border-slate-700 bg-slate-900/90 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-white capitalize">
                          {phoneTab === 'load'
                            ? 'Load e₹ from Bank A/C'
                            : phoneTab === 'send'
                              ? 'Pay Friend / Merchant QR'
                              : phoneTab === 'receive'
                                ? 'Simulate Receiving e₹'
                                : 'Redeem e₹ to Bank A/C'}
                        </span>
                        <button onClick={() => setPhoneTab('home')} className="text-[10px] text-slate-400 hover:text-white">
                          Cancel
                        </button>
                      </div>

                      {phoneTab === 'send' && (
                        <select
                          value={recipientIdx}
                          onChange={(e) => setRecipientIdx(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                        >
                          {RECIPIENTS.map((r, i) => (
                            <option key={r.id} value={i}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      )}

                      <div className="grid grid-cols-5 gap-1.5">
                        {[50, 120, 250, 500, 1000].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setAmount(preset)}
                            className={`rounded-lg border py-1.5 text-[10px] font-bold transition ${
                              amount === preset
                                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                                : 'border-slate-700 bg-slate-950 text-slate-400'
                            }`}
                          >
                            ₹{preset}
                          </button>
                        ))}
                      </div>

                      <input
                        type="number"
                        min={1}
                        value={amount}
                        onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-white"
                      />

                      <button
                        onClick={
                          phoneTab === 'load'
                            ? handleLoad
                            : phoneTab === 'send'
                              ? handleSend
                              : phoneTab === 'receive'
                                ? handleReceive
                                : handleRedeem
                        }
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-2.5 text-xs font-extrabold text-slate-950"
                      >
                        {phoneTab === 'load' ? (
                          <CreditCard className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        Confirm ₹{amount}
                      </button>
                    </div>
                  )}

                  {/* Recent Passbook */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                      <span>Recent Activity</span>
                      <span>Click to replay flow</span>
                    </div>
                    <div className="max-h-[185px] space-y-1.5 overflow-y-auto pr-0.5">
                      {history.length === 0 ? (
                        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-center text-[11px] text-slate-500">
                          Tap Load, Send, Receive or Redeem above!
                        </div>
                      ) : (
                        history.map((tx) => (
                          <button
                            key={tx.id}
                            onClick={() => launchFlowVideo(tx.type)}
                            className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2 text-left transition hover:border-cyan-500/40"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-bold text-white">{tx.title}</div>
                              <div className="text-[9px] text-slate-400">{tx.time} · Tap to watch flow</div>
                            </div>
                            <span
                              className={`shrink-0 font-mono text-xs font-extrabold ${
                                tx.sign === '+'
                                  ? 'text-emerald-300'
                                  : tx.sign === '-'
                                    ? 'text-amber-300'
                                    : 'text-cyan-300'
                              }`}
                            >
                              {tx.amount > 0 ? `${tx.sign}₹${tx.amount}` : 'ACTIVE'}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Home Bar (desktop/tablet frame only) */}
            <div className="hidden justify-center pb-2.5 pt-1 sm:flex">
              <span className="h-1 w-28 rounded-full bg-slate-700" />
            </div>
          </div>
        </div>

        {/* ================= RIGHT: LIVE VIDEO-STYLE ANIMATED FLOW PLAYER ================= */}
        <div
          className={`glass-card min-w-0 flex-col gap-3.5 overflow-hidden rounded-2xl p-3.5 sm:gap-4 sm:p-6 ${
            mobilePane === 'phone' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          {/* Flow Selector + Simple / Technical Mode Toggle */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  {simpleMode ? activeFlow.simpleLabel.replace(/^\d+\.\s*/, '') : activeFlow.label}
                </h3>
                <p className="text-xs text-slate-400">
                  {simpleMode
                    ? 'Step-by-step plain-English guide — watch every helper work slowly'
                    : activeFlow.headline}
                </p>
              </div>
              <div className="inline-flex shrink-0 rounded-xl border border-slate-700 bg-slate-950 p-0.5">
                <button
                  type="button"
                  onClick={() => setSimpleMode(true)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    simpleMode ? 'bg-emerald-400 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3 w-3" />
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => setSimpleMode(false)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    !simpleMode ? 'bg-cyan-400 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Cpu className="h-3 w-3" />
                  Technical
                </button>
              </div>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:flex-wrap">
              {(Object.keys(SIM_FLOWS) as SimActionId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    stopPlayback()
                    setSelectedNodeId(null)
                    setActiveFlowId(id)
                    setStepIdx(0)
                  }}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    activeFlowId === id
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {simpleMode ? SIM_FLOWS[id].simpleLabel : id.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Warm Plain-English Story Intro Banner */}
            <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3.5 py-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <p className="text-xs leading-relaxed text-cyan-100">{activeFlow.laymanSummary}</p>
            </div>
          </div>

          {/* Progress Bar + Slow Voice-Synced Playback Controls */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-300">
              <span>
                Step {stepIdx + 1} of {activeFlow.steps.length}
                {voiceOn && isPlayingFlow && (
                  <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                    Voice-Synced · Waits to finish speaking
                  </span>
                )}
              </span>
              <span className="font-mono text-cyan-300">{Math.round(progressPct)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    stopPlayback()
                    const prev = Math.max(0, stepIdx - 1)
                    setStepIdx(prev)
                    if (voiceOn) speakSingleStep(activeFlow.steps[prev])
                  }}
                  disabled={stepIdx === 0}
                  className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 disabled:opacity-40 sm:p-2"
                  title="Previous step"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingFlow) {
                      stopPlayback()
                      return
                    }
                    const start = stepIdx >= activeFlow.steps.length - 1 ? 0 : stepIdx
                    if (voiceOn) {
                      startVoiceTour(activeFlowId, start)
                    } else {
                      setIsVoiceTour(false)
                      setStepIdx(start)
                      setIsPlayingFlow(true)
                      audio.playChime(580)
                    }
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-cyan-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 sm:flex-initial sm:py-2"
                >
                  {isPlayingFlow ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  {isPlayingFlow
                    ? 'Pause'
                    : stepIdx === activeFlow.steps.length - 1
                      ? 'Replay Story'
                      : 'Play Slow Guide'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopPlayback()
                    const next = Math.min(activeFlow.steps.length - 1, stepIdx + 1)
                    setStepIdx(next)
                    if (voiceOn) speakSingleStep(activeFlow.steps[next])
                  }}
                  disabled={stepIdx === activeFlow.steps.length - 1}
                  className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 disabled:opacity-40 sm:p-2"
                  title="Next step"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {!voiceOn && (
                  <select
                    value={flowSpeed}
                    onChange={(e) => setFlowSpeed(Number(e.target.value))}
                    className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-[11px] font-bold text-slate-200 sm:flex-initial sm:py-1.5"
                    title="Reading pace when voice is off"
                  >
                    <option value={0.5}>0.5x Super Slow (7.5s)</option>
                    <option value={0.7}>0.7x Slow Guide (5.5s)</option>
                    <option value={1}>1x Normal (4s)</option>
                    <option value={1.5}>1.5x Fast (2.6s)</option>
                    <option value={2}>2x Quick (1.6s)</option>
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceOn
                    setVoiceOn(next)
                    if (next) {
                      if (isPlayingFlow) {
                        startVoiceTour(activeFlowId, stepIdx)
                      } else {
                        speakSingleStep(currentStep)
                      }
                    } else {
                      setStepIdx(stepIdx)
                      setIsVoiceTour(false)
                      audio.stop()
                    }
                  }}
                  className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-[11px] font-bold sm:py-1.5 ${
                    !voiceOn ? '' : 'flex-1 sm:flex-initial'
                  } ${
                    voiceOn
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  Voice {voiceOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Simple Horizontal Relay Journey Strip */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {activeFlow.steps.map((s, idx) => {
              const active = idx === stepIdx
              const done = idx < stepIdx
              return (
                <div key={`relay-${s.id}`} className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopPlayback()
                      setStepIdx(idx)
                      if (voiceOn) speakSingleStep(s)
                      else audio.playChime(540)
                    }}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                      active
                        ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                        : done
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="font-black">{done ? '✓' : s.step}</span>
                    <span>{simpleMode ? LAYER_SIMPLE_LABEL[s.layer] : s.layer}</span>
                  </button>
                  {idx < activeFlow.steps.length - 1 && (
                    <ArrowRight className={`h-3 w-3 shrink-0 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Active Step Spotlight Card */}
          <div className="rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-amber-950/35 via-slate-900/95 to-cyan-950/30 p-4 sm:p-5 shadow-xl shadow-amber-500/10">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-sm font-black text-slate-950">
                  {currentStep.step}
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {simpleMode ? `Step ${currentStep.step} — Happening Right Now` : 'Active Component Right Now'}
                  </div>
                  <div className="text-base font-extrabold text-white sm:text-lg">
                    {simpleMode ? currentStep.friendlyTitle : currentStep.component}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {!simpleMode && currentStep.port && (
                  <span className="rounded-lg bg-black/45 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-300">
                    {currentStep.port}
                  </span>
                )}
                {!simpleMode && (
                  <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-1 font-mono text-[10px] font-semibold text-slate-300">
                    {currentStep.protocol}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => speakSingleStep(currentStep)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25"
                  title="Listen to this step slowly"
                >
                  <Volume2 className="h-3 w-3" />
                  Hear Step
                </button>
                <span className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase ${LAYER_STYLE[currentStep.layer]}`}>
                  {simpleMode ? LAYER_SIMPLE_LABEL[currentStep.layer] : currentStep.layer}
                </span>
              </div>
            </div>

            {/* Live Hop Route Strip */}
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/70 px-3 py-2 text-xs font-bold">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                {simpleMode ? 'Hand-off' : 'Live Hop'}
              </span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-100">
                {simpleMode ? currentStep.friendlyFrom : currentStep.from}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-200 ring-1 ring-amber-400/40">
                {simpleMode ? currentStep.friendlyTo : currentStep.to}
              </span>
            </div>

            {/* Main Easy-to-Read Story */}
            <p className="mt-3 text-sm leading-relaxed text-slate-100">
              {simpleMode ? currentStep.story : currentStep.simpleExplain}
            </p>

            {/* Real-Life Analogy Box */}
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div className="text-xs leading-relaxed text-amber-100">
                <strong className="text-amber-300">In real life: </strong>
                {currentStep.analogy}
              </div>
            </div>

            {/* Why It Matters / What Changed */}
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-emerald-300">What changed: </strong>
                  {currentStep.whatChanged}
                </span>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  <strong className="text-cyan-300">Why safe: </strong>
                  {currentStep.whyItMatters}
                </span>
              </div>
            </div>
          </div>

          {/* Live "Components Working Right Now" Cards */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Who Is Working Right Now ({currentStep.activeNodes.length} {currentStep.activeNodes.length === 1 ? 'helper' : 'helpers'})
              </span>
              <span className="text-[10px] text-slate-400">Tap any card to hear it</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {currentStep.activeNodes.map((nodeId) => {
                const guide = BACKEND_NODE_GUIDE[nodeId]
                return (
                  <button
                    key={`active-guide-${nodeId}`}
                    type="button"
                    onClick={() => {
                      setSelectedNodeId(nodeId)
                      speakComponentGuide(nodeId)
                    }}
                    className="group rounded-xl border border-amber-400/35 bg-amber-950/15 p-2.5 text-left transition hover:border-amber-400 hover:bg-amber-950/30"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-xs font-extrabold text-amber-100">{guide.simpleName}</span>
                      <Volume2 className="h-3.5 w-3.5 shrink-0 text-amber-300 opacity-70 transition group-hover:opacity-100" />
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-200">{guide.job}</p>
                    <p className="mt-1 text-[10px] italic text-amber-200/80">{guide.analogy}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3-Column Live Role Breakdown: RTSP vs DTSP vs NPCI */}
          <div className="grid gap-2.5 md:grid-cols-3">
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                  {simpleMode ? 'Your Bank (RTSP)' : 'RTSP (Retail Core)'}
                </span>
                <span className="h-2 w-2 rounded-full bg-amber-400" />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
                {simpleMode ? currentStep.rtspSimple : currentStep.rtspRole}
              </p>
            </div>
            <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                  {simpleMode ? 'Digital Vault (DTSP)' : 'DTSP (Blockchain)'}
                </span>
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
                {simpleMode ? currentStep.dtspSimple : currentStep.dtspRole}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                  {simpleMode ? 'National Umpire (NPCI)' : 'NPCI (Clearing/Orderer)'}
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
                {simpleMode ? currentStep.npciSimple : currentStep.npciRole}
              </p>
            </div>
          </div>

          {/* Live 4-Tier Backend Architecture Map */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  {simpleMode ? 'Full Map — Every Helper Behind Your Phone' : 'Live 4-Tier Backend Architecture Map'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  Click any box to read what it does in simple words &amp; jump to that step
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Done
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-slate-600" />
                  Waiting
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {BACKEND_TIERS.map((tier) => (
                <div key={tier.id} className={`rounded-xl border p-2.5 ${tier.border}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider ${tier.headerText}`}>
                      {simpleMode ? tier.simpleTitle : tier.title}
                    </span>
                    <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                      {simpleMode ? tier.simpleBadge : tier.badge}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                    {tier.nodes.map((node) => {
                      const guide = BACKEND_NODE_GUIDE[node.id]
                      const isActive = activeNodeSet.has(node.id)
                      const isVisited = !isActive && visitedNodeSet.has(node.id)
                      const isSelected = selectedNodeId === node.id
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => {
                            setSelectedNodeId(node.id)
                            const hit = activeFlow.steps.findIndex((st) => st.activeNodes.includes(node.id))
                            if (hit >= 0) {
                              stopPlayback()
                              setStepIdx(hit)
                              if (voiceOn) speakComponentGuide(node.id)
                              else audio.playChime(560)
                            } else {
                              if (voiceOn) speakComponentGuide(node.id)
                              showToast(`${guide.simpleName} isn't needed in this flow`)
                            }
                          }}
                          className={`relative rounded-lg border p-2 text-left transition-all duration-300 ${
                            isActive
                              ? 'z-10 scale-[1.04] border-amber-400 bg-amber-500/20 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/60'
                              : isSelected
                                ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400/50'
                                : isVisited
                                  ? 'border-emerald-500/45 bg-emerald-500/10 hover:border-emerald-400'
                                  : 'border-slate-800 bg-slate-950/60 opacity-60 hover:opacity-95'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`text-[10px] font-extrabold leading-tight ${
                                isActive ? 'text-amber-100' : isVisited ? 'text-emerald-100' : 'text-slate-200'
                              }`}
                            >
                              {simpleMode ? guide.simpleName : node.label}
                            </span>
                            {isActive ? (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-400 px-1 py-px text-[8px] font-black text-slate-950">
                                <span className="h-1 w-1 animate-ping rounded-full bg-slate-950" />
                                LIVE
                              </span>
                            ) : isVisited ? (
                              <span className="shrink-0 text-[10px] font-black text-emerald-400">✓</span>
                            ) : null}
                          </div>
                          <div className="mt-0.5 text-[9px] leading-tight text-slate-400">
                            {simpleMode ? node.label : node.sub}
                          </div>
                          {!simpleMode && node.port && (
                            <div className="mt-1 font-mono text-[8px] font-semibold text-cyan-300/90">
                              {node.port}
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Component Plain-English Guide Panel */}
            {selectedNodeId && (
              <div className="mt-3 rounded-xl border border-cyan-400/50 bg-cyan-950/25 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      Component Explained in Simple Words
                    </div>
                    <div className="text-sm font-extrabold text-white">
                      {BACKEND_NODE_GUIDE[selectedNodeId].simpleName}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakComponentGuide(selectedNodeId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-[10px] font-bold text-cyan-100"
                    >
                      <Volume2 className="h-3 w-3" />
                      Hear It
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(null)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300"
                    >
                      Close
                    </button>
                  </div>
                </div>
                <div className="mt-2 grid gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded-lg bg-black/30 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-amber-300">In Real Life</div>
                    <p className="mt-1 text-slate-200">{BACKEND_NODE_GUIDE[selectedNodeId].analogy}</p>
                  </div>
                  <div className="rounded-lg bg-black/30 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-cyan-300">What It Does</div>
                    <p className="mt-1 text-slate-200">{BACKEND_NODE_GUIDE[selectedNodeId].job}</p>
                  </div>
                  <div className="rounded-lg bg-black/30 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-emerald-300">Why We Need It</div>
                    <p className="mt-1 text-slate-200">{BACKEND_NODE_GUIDE[selectedNodeId].whyNeeded}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* All Steps Visual Track */}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {activeFlow.steps.map((s, idx) => {
              const active = idx === stepIdx
              const done = idx < stepIdx
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    stopPlayback()
                    setStepIdx(idx)
                    if (voiceOn) speakSingleStep(s)
                    else audio.playChime(540)
                  }}
                  className={`relative rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'scale-[1.02] border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/40 shadow-lg'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/60 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-extrabold ${
                        active
                          ? 'bg-amber-400 text-slate-950'
                          : done
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {done ? '✓' : s.step}
                    </span>
                    <span className={`rounded border px-1.5 py-0.5 text-[8px] font-bold uppercase ${LAYER_STYLE[s.layer]}`}>
                      {simpleMode ? LAYER_SIMPLE_LABEL[s.layer] : s.layer}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[11px] font-extrabold text-white">
                    {simpleMode ? s.friendlyTitle : s.component}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-300">
                    {simpleMode ? s.analogy : s.title}
                  </div>
                  {active && (
                    <RefreshCw className="absolute right-2.5 bottom-2.5 h-3 w-3 animate-spin text-amber-300" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ================= FULL-WIDTH STEP-BY-STEP STORY / BACKEND TRACE TABLE ================= */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 sm:px-6">
          <div>
            <h3 className="text-sm font-extrabold text-white">
              {simpleMode
                ? `Complete Easy Guide — ${activeFlow.simpleLabel.replace(/^\d+\.\s*/, '')}`
                : `Full Backend Execution Trace — ${activeFlow.label}`}
            </h3>
            <p className="text-[11px] text-slate-400">
              {simpleMode
                ? 'Every step from start to finish in plain everyday words. Click any row to jump there.'
                : 'Every hop across Phone, DMZ, RTSP, DTSP & NPCI (no raw JSON payloads or sample IPs). Click any row to jump.'}
            </p>
          </div>
          <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-cyan-300">
            {activeFlow.steps.length} {simpleMode ? 'Easy Steps' : 'Backend Hops'}
          </span>
        </div>

        {/* Mobile Stacked Step Cards (Zero Horizontal Overflow!) */}
        <div className="space-y-2.5 p-3 md:hidden">
          {activeFlow.steps.map((s, idx) => {
            const isActive = idx === stepIdx
            const isDone = idx < stepIdx
            return (
              <button
                key={`mob-${s.id}`}
                type="button"
                onClick={() => {
                  stopPlayback()
                  setStepIdx(idx)
                  setMobilePane('flow')
                  if (voiceOn) speakSingleStep(s)
                  else audio.playChime(520)
                }}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  isActive
                    ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/50'
                    : isDone
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                        isActive
                          ? 'bg-amber-400 text-slate-950'
                          : isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isDone ? '✓' : s.step}
                    </span>
                    <span className="text-xs font-extrabold text-white">
                      {simpleMode ? s.friendlyTitle : s.title}
                    </span>
                  </div>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${LAYER_STYLE[s.layer]}`}>
                    {simpleMode ? LAYER_SIMPLE_LABEL[s.layer] : s.layer}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-300">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5">{simpleMode ? s.friendlyFrom : s.from}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-amber-400" />
                  <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-cyan-200">
                    {simpleMode ? s.friendlyTo : s.to}
                  </span>
                </div>

                <p className="mt-2 text-[11px] leading-relaxed text-slate-200">
                  {simpleMode ? s.story : s.simpleExplain}
                </p>
                {simpleMode && (
                  <p className="mt-1 text-[10px] italic text-amber-200/90">{s.analogy}</p>
                )}
                {!simpleMode && s.port && (
                  <div className="mt-1.5 font-mono text-[10px] text-cyan-300">
                    {s.port} · {s.protocol}
                  </div>
                )}
                <div className="mt-2 space-y-1 border-t border-slate-800/70 pt-2 text-[10px]">
                  <div className="text-amber-300">
                    <strong>{simpleMode ? 'Bank:' : 'RTSP:'}</strong> {simpleMode ? s.rtspSimple : s.rtspRole}
                  </div>
                  <div className="text-cyan-300">
                    <strong>{simpleMode ? 'Vault:' : 'DTSP:'}</strong> {simpleMode ? s.dtspSimple : s.dtspRole}
                  </div>
                  <div className="text-emerald-300">
                    <strong>NPCI:</strong> {simpleMode ? s.npciSimple : s.npciRole}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Desktop Full Trace Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <th className="w-12 px-4 py-2.5">#</th>
                <th className="px-3 py-2.5">{simpleMode ? 'Who Passes to Whom' : 'From → To'}</th>
                {!simpleMode && <th className="px-3 py-2.5">Port / Protocol</th>}
                <th className="px-3 py-2.5">{simpleMode ? 'Area' : 'Layer'}</th>
                <th className="px-4 py-2.5">
                  {simpleMode ? 'Simple Explanation & Real-Life Example' : 'What Happened (RTSP / DTSP / NPCI)'}
                </th>
              </tr>
            </thead>
            <tbody>
              {activeFlow.steps.map((s, idx) => {
                const isActive = idx === stepIdx
                const isDone = idx < stepIdx
                return (
                  <tr
                    key={s.id}
                    onClick={() => {
                      stopPlayback()
                      setStepIdx(idx)
                      if (voiceOn) speakSingleStep(s)
                      else audio.playChime(520)
                    }}
                    className={`cursor-pointer border-b border-slate-800/60 transition ${
                      isActive
                        ? 'bg-amber-500/15'
                        : isDone
                          ? 'bg-emerald-500/5 hover:bg-emerald-500/10'
                          : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                          isActive
                            ? 'bg-amber-400 text-slate-950'
                            : isDone
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {isDone ? '✓' : s.step}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-top font-semibold text-slate-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{simpleMode ? s.friendlyFrom : s.from}</span>
                        <ArrowRight className="h-3 w-3 shrink-0 text-amber-400" />
                        <span className={isActive ? 'text-amber-200' : 'text-cyan-200'}>
                          {simpleMode ? s.friendlyTo : s.to}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-slate-400">
                        {simpleMode ? s.friendlyTitle : s.component}
                      </div>
                    </td>
                    {!simpleMode && (
                      <td className="px-3 py-3 align-top font-mono text-[11px]">
                        {s.port && <div className="font-bold text-cyan-300">{s.port}</div>}
                        <div className="text-[10px] text-slate-400">{s.protocol}</div>
                      </td>
                    )}
                    <td className="px-3 py-3 align-top">
                      <span className={`inline-block rounded border px-2 py-0.5 text-[9px] font-bold uppercase ${LAYER_STYLE[s.layer]}`}>
                        {simpleMode ? LAYER_SIMPLE_LABEL[s.layer] : s.layer}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="font-bold text-white">{simpleMode ? s.friendlyTitle : s.title}</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-slate-200">
                        {simpleMode ? s.story : s.simpleExplain}
                      </div>
                      {simpleMode && (
                        <div className="mt-1 text-[10px] italic text-amber-200/90">
                          {s.analogy}
                        </div>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                        <span className="text-amber-300/90">
                          <strong>{simpleMode ? 'Bank:' : 'RTSP:'}</strong>{' '}
                          {simpleMode ? s.rtspSimple : s.rtspRole}
                        </span>
                        <span className="text-cyan-300/90">
                          <strong>{simpleMode ? 'Vault:' : 'DTSP:'}</strong>{' '}
                          {simpleMode ? s.dtspSimple : s.dtspRole}
                        </span>
                        <span className="text-emerald-300/90">
                          <strong>{simpleMode ? 'NPCI:' : 'NPCI:'}</strong>{' '}
                          {simpleMode ? s.npciSimple : s.npciRole}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
