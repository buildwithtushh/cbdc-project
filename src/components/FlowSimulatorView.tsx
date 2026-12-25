import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react'
import { CBDC_FLOWS } from '../data/flowsData'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface FlowSimulatorViewProps {
  audio: AudioState
  onAskGemini: (prompt: string, context: string) => void
}

export function FlowSimulatorView({ audio, onAskGemini }: FlowSimulatorViewProps) {
  const [scenarioId, setScenarioId] = useState(CBDC_FLOWS[1].id) // Default to Retail e₹ Load!
  const [stepIdx, setStepIdx] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)
  const [autoNarrate, setAutoNarrate] = useState(false)

  const scenario = CBDC_FLOWS.find((f) => f.id === scenarioId) || CBDC_FLOWS[0]
  const step = scenario.steps[stepIdx] || scenario.steps[0]

  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= scenario.steps.length) {
          setIsAutoPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 4200)
    return () => window.clearInterval(timer)
  }, [isAutoPlaying, scenario.steps.length])

  useEffect(() => {
    if (autoNarrate) {
      audio.speak(`${scenario.shortTitle} · Step ${step.stepNumber}`, step.audioScript)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, scenarioId, autoNarrate])

  const selectScenario = (id: string) => {
    audio.playChime(520)
    setScenarioId(id)
    setStepIdx(0)
    setIsAutoPlaying(false)
  }

  return (
    <div className="space-y-5 pb-24">
      {/* Scenario Selector Pills */}
      <div className="glass-card flex flex-wrap gap-2 rounded-2xl p-3">
        {CBDC_FLOWS.map((flow) => {
          const active = flow.id === scenario.id
          return (
            <button
              key={flow.id}
              onClick={() => selectScenario(flow.id)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-white shadow-md shadow-cyan-500/10'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: flow.accentColor }} />
              {flow.shortTitle}
            </button>
          )
        })}
      </div>

      {/* Scenario Header & Playback Controls */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: `${scenario.accentColor}33`, border: `1px solid ${scenario.accentColor}77` }}
              >
                {scenario.badge}
              </span>
              <span className="text-xs font-medium text-slate-400">
                Step {stepIdx + 1} of {scenario.steps.length}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white">{scenario.title}</h2>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-300">{scenario.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-200 transition hover:border-cyan-500 disabled:opacity-40"
              title="Previous step"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                if (!isAutoPlaying && stepIdx === scenario.steps.length - 1) setStepIdx(0)
                setIsAutoPlaying((v) => !v)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isAutoPlaying ? 'Pause Flow' : 'Auto-Play'}
            </button>
            <button
              onClick={() => setStepIdx((i) => Math.min(scenario.steps.length - 1, i + 1))}
              disabled={stepIdx === scenario.steps.length - 1}
              className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-200 transition hover:border-cyan-500 disabled:opacity-40"
              title="Next step"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setStepIdx(0)
                setIsAutoPlaying(false)
              }}
              className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:border-slate-500"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const next = !autoNarrate
                setAutoNarrate(next)
                if (next) audio.speak(`${scenario.shortTitle} · Step ${step.stepNumber}`, step.audioScript)
                else audio.stop()
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                autoNarrate
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-500/40'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              {autoNarrate ? 'Voice ON' : 'Auto-Narrate'}
            </button>
          </div>
        </div>

        {/* Animated Actors Ribbon */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Participants:</span>
          {scenario.actors.map((actor) => (
            <span
              key={actor}
              className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300"
            >
              {actor}
            </span>
          ))}
        </div>
      </div>

      {/* Main Animated Packet Stage */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-[#0b162c] via-[#081224] to-[#081924] p-5 sm:p-6"
        >
          {/* Animated Packet Transfer Lane */}
          <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#050b16]/90 p-5 md:flex-row">
            {/* Source Box */}
            <div className="w-full rounded-xl border border-cyan-500/45 bg-cyan-500/10 p-3 text-center md:w-56">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Source</div>
              <div className="mt-1 text-sm font-extrabold text-white">{step.from}</div>
              <div className="mt-1 text-[11px] text-slate-400">{step.zone}</div>
            </div>

            {/* Animated Signal Bridge */}
            <div className="relative flex w-full flex-1 flex-col items-center justify-center px-2 py-2">
              <div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
                  {step.protocol}
                </span>
                {step.port && (
                  <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-semibold text-cyan-300">
                    Port: {step.port}
                  </span>
                )}
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                  {step.latency}
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  key={`pkt-${step.id}`}
                  initial={{ x: '-20%' }}
                  animate={{ x: '115%' }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                  className="absolute inset-y-0 w-24 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-emerald-300 shadow-[0_0_16px_rgba(34,211,238,0.85)]"
                />
              </div>
              <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <Zap className="h-3 w-3 text-amber-400" />
                Live Encrypted Packet Transfer
                <ArrowRight className="h-3 w-3 text-cyan-400" />
              </div>
            </div>

            {/* Destination Box */}
            <div className="w-full rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-3 text-center md:w-56">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Destination</div>
              <div className="mt-1 text-sm font-extrabold text-white">{step.to}</div>
              <div className="mt-1 text-[11px] text-slate-400">Actor: {step.actor}</div>
            </div>
          </div>

          {/* Step Details + Payload JSON */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-cyan-500/20 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                    STEP {step.stepNumber}
                  </span>
                  {step.complianceTag && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <ShieldCheck className="h-3 w-3" />
                      {step.complianceTag}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => audio.speak(`${scenario.shortTitle} · Step ${step.stepNumber}`, step.audioScript)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Speak This Step
                </button>
                <button
                  onClick={() =>
                    onAskGemini(
                      `Deep-dive into Step ${step.stepNumber} ("${step.title}") of the CBDC "${scenario.title}" flow. Explain failure/reversal cases and RBI/NPCI checks.`,
                      JSON.stringify(step, null, 2),
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask Gemini Failure Cases
                </button>
              </div>

              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Active Architecture Nodes
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {step.highlightNodes.map((nid) => (
                    <span key={nid} className="rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-cyan-300">
                      {nid}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Verification Checkpoints (No Raw Payloads or IPs) */}
            <div className="flex flex-col rounded-xl border border-cyan-500/25 bg-[#040811] lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5 text-[11px]">
                <span className="font-bold uppercase tracking-wider text-cyan-300">What Gets Verified at This Step</span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Encrypted & Audited
                </span>
              </div>
              <ul className="flex-1 space-y-2.5 p-3.5">
                {step.checkpoints.map((cp, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 text-xs leading-relaxed text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{cp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Full Step Timeline */}
      <div className="glass-card rounded-2xl p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Step Timeline</h3>
          <span className="text-xs text-emerald-300">
            <strong>Outcome:</strong> {scenario.businessOutcome}
          </span>
        </div>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
          {scenario.steps.map((s, idx) => {
            const active = idx === stepIdx
            const done = idx < stepIdx
            return (
              <button
                key={s.id}
                onClick={() => {
                  setStepIdx(idx)
                  setIsAutoPlaying(false)
                  audio.playChime(500 + idx * 45)
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-md'
                    : done
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className={active ? 'text-cyan-300' : done ? 'text-emerald-300' : 'text-slate-500'}>
                    STEP {s.stepNumber}
                  </span>
                  <span className="font-mono text-slate-400">{s.latency}</span>
                </div>
                <div className="mt-1 line-clamp-2 text-xs font-semibold text-white">{s.title}</div>
                <div className="mt-1 truncate text-[10px] text-slate-400">{s.from} → {s.to}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
