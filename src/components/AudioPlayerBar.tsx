import { Loader2, Pause, Play, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react'
import { useState } from 'react'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface AudioPlayerBarProps {
  audio: AudioState
}

export function AudioPlayerBar({ audio }: AudioPlayerBarProps) {
  const [dismissedText, setDismissedText] = useState('')
  const visible =
    (audio.isPlaying || audio.isSynthesizing || Boolean(audio.currentTitle)) &&
    audio.currentText !== dismissedText

  if (!visible) return null

  const usingGemini = audio.voiceEngine === 'gemini' && audio.isGeminiVoiceReady

  return (
    <div className="fixed bottom-[68px] right-3 left-3 z-[55] rounded-2xl border border-amber-500/40 bg-[#0b1427]/95 px-3.5 py-2.5 shadow-2xl shadow-black/70 backdrop-blur-xl sm:left-auto sm:right-4 sm:w-full sm:max-w-md">
      <div className="flex items-center gap-2.5">
        {/* Waveform indicator */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center gap-0.5 rounded-lg bg-amber-500/15 px-1.5">
          {audio.isSynthesizing ? (
            <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
          ) : audio.isPlaying && !audio.isPaused ? (
            <>
              <span className="animate-wave-1 w-0.5 rounded-full bg-amber-400" />
              <span className="animate-wave-2 w-0.5 rounded-full bg-cyan-400" />
              <span className="animate-wave-3 w-0.5 rounded-full bg-emerald-400" />
              <span className="animate-wave-4 w-0.5 rounded-full bg-amber-300" />
            </>
          ) : (
            <Volume2 className="h-4 w-4 text-amber-400" />
          )}
        </div>

        {/* Title & snippet */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <div className="truncate text-[11px] font-bold text-white">{audio.currentTitle}</div>
            {usingGemini && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                <Sparkles className="h-2.5 w-2.5" />
                {audio.geminiVoice}
              </span>
            )}
          </div>
          <div className="truncate text-[10px] text-slate-400">
            {audio.isSynthesizing
              ? 'Generating real Gemini AI voice...'
              : audio.ttsNotice || audio.currentText}
          </div>
        </div>

        {/* Speed */}
        <select
          value={audio.rate}
          onChange={(e) => audio.setRate(Number(e.target.value))}
          className="rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-[10px] font-semibold text-slate-200 focus:border-cyan-500 focus:outline-none"
          title="Narration speed"
        >
          <option value={0.85}>0.85x</option>
          <option value={1}>1.0x</option>
          <option value={1.15}>1.15x</option>
          <option value={1.3}>1.3x</option>
          <option value={1.5}>1.5x</option>
        </select>

        {/* Controls */}
        <div className="flex items-center gap-1">
          {audio.isPlaying && !audio.isPaused ? (
            <button
              onClick={audio.pause}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
              title="Pause"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          ) : audio.isPaused ? (
            <button
              onClick={audio.resume}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
              title="Resume"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={() => {
                setDismissedText('')
                audio.speak(audio.currentTitle, audio.currentText)
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30"
              title="Replay"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={audio.stop}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
            title="Stop"
          >
            <Square className="h-3 w-3" />
          </button>
          <button
            onClick={() => audio.setSoundFxEnabled(!audio.soundFxEnabled)}
            className="hidden h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:text-white sm:flex"
            title={audio.soundFxEnabled ? 'Mute sound chimes' : 'Enable sound chimes'}
          >
            {audio.soundFxEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
          </button>
          <button
            onClick={() => {
              audio.stop()
              setDismissedText(audio.currentText)
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-white"
            title="Dismiss player"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
