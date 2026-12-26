import { useState } from 'react'
import { ChevronDown, ChevronUp, Headphones, Pause, Play, Square } from 'lucide-react'
import { FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS } from '../data/fullArchAudio'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface FullArchAudioCardProps {
  audio: AudioState
}

export function FullArchAudioCard({ audio }: FullArchAudioCardProps) {
  const [showScript, setShowScript] = useState(false)
  const isThisPlaying = audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE)

  return (
    <section className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-950/35 via-[#0b152a] to-cyan-950/30 p-4 shadow-xl sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
            <Headphones className="h-3 w-3" />
            One-Shot Voice Explanation · 7 Chapters · ~5.5 min
          </div>
          <h2 className="mt-1.5 text-base font-extrabold text-white sm:text-lg">
            Explain Entire Architecture — Every Full Form & Component
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Single continuous audio covering <strong className="text-cyan-200">all full forms</strong>,{' '}
            <strong className="text-fuchsia-200">rCBDC / wCBDC / UTXO</strong>,{' '}
            <strong className="text-amber-200">Customer → WAF → AppGW → RTSP → BIG/CBS/UPI</strong>,{' '}
            <strong className="text-emerald-200">DTSP 5-Peer Cluster</strong> &{' '}
            <strong className="text-teal-200">NPCI + Observability</strong>.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <select
            value={audio.rate}
            onChange={(e) => audio.setRate(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 focus:border-amber-400 focus:outline-none"
            title="Playback speed"
          >
            <option value={0.85}>0.85x</option>
            <option value={1}>1.0x</option>
            <option value={1.15}>1.15x</option>
            <option value={1.3}>1.3x</option>
            <option value={1.5}>1.5x</option>
          </select>

          {!isThisPlaying ? (
            <button
              onClick={() => audio.playTour(FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS, 0)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110 active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Live Guided Tour
            </button>
          ) : audio.isPaused ? (
            <button
              onClick={audio.resume}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume
            </button>
          ) : (
            <button
              onClick={audio.pause}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
            >
              <Pause className="h-4 w-4 fill-current" />
              Pause
            </button>
          )}

          {isThisPlaying && (
            <button
              onClick={audio.stop}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          )}

          <button
            onClick={() => setShowScript((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/40"
          >
            {showScript ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {showScript ? 'Hide Script' : 'Read Along'}
          </button>
        </div>
      </div>

      {/* Clickable Synchronized Chapter Pills */}
      <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
        <span className="shrink-0 pr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Chapters:
        </span>
        {FULL_ARCH_CHAPTERS.map((ch, idx) => {
          const chPlaying = audio.isPlaying && audio.activeSegmentId === ch.id
          return (
            <button
              key={ch.id}
              onClick={() => audio.playTour(FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS, idx)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                chPlaying
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100 ring-2 ring-amber-400/40'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-amber-500/40 hover:text-amber-200'
              }`}
              title={`Jump live tour to: ${ch.title}`}
            >
              <Play className={`h-2.5 w-2.5 ${chPlaying ? 'fill-amber-300 text-amber-300' : ''}`} />
              <span>{ch.title}</span>
            </button>
          )
        })}
      </div>

      {/* Expandable Full Transcript */}
      {showScript && (
        <div className="mt-4 max-h-96 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-[#060b16]/90 p-4 text-xs leading-relaxed text-slate-300">
          {FULL_ARCH_CHAPTERS.map((ch, idx) => (
            <div
              key={ch.id}
              className={`space-y-1 rounded-lg p-2 ${
                audio.isPlaying && audio.activeSegmentId === ch.id ? 'bg-amber-500/10 border border-amber-500/35' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-extrabold text-amber-300">{ch.title}</h3>
                <button
                  onClick={() => audio.playTour(FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS, idx)}
                  className="text-[10px] font-semibold text-cyan-300 hover:underline"
                >
                  Play from here
                </button>
              </div>
              <p>{ch.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
