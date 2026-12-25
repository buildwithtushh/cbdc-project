import { useCallback, useEffect, useRef, useState } from 'react'

export interface AudioState {
  isSupported: boolean
  isPlaying: boolean
  isPaused: boolean
  currentTitle: string
  currentText: string
  rate: number
  voices: SpeechSynthesisVoice[]
  selectedVoiceURI: string
  soundFxEnabled: boolean
  speak: (title: string, text: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  setRate: (rate: number) => void
  setSelectedVoiceURI: (uri: string) => void
  setSoundFxEnabled: (enabled: boolean) => void
  playChime: (freq?: number) => void
}

export function useSpeechNarrator(): AudioState {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentText, setCurrentText] = useState('')
  const [rate, setRate] = useState(1.0)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('')
  const [soundFxEnabled, setSoundFxEnabled] = useState(true)
  const audioCtxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!isSupported) return
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
    return () => {
      window.speechSynthesis.cancel()
    }
  }, [isSupported])

  const playChime = useCallback(
    (freq = 560) => {
      if (!soundFxEnabled || typeof window === 'undefined') return
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx()
        const ctx = audioCtxRef.current
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.08)
        gain.gain.setValueAtTime(0.035, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.15)
      } catch {
        // Ignore autoplay restriction
      }
    },
    [soundFxEnabled],
  )

  const stop = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setIsPaused(false)
  }, [isSupported])

  const speak = useCallback(
    (title: string, text: string) => {
      if (!isSupported) return
      window.speechSynthesis.cancel()
      playChime(520)
      const cleaned = text.replace(/[`*_#]/g, '').trim()
      const utterance = new SpeechSynthesisUtterance(cleaned)
      utterance.rate = rate
      utterance.lang = 'en-IN'
      const manual = voices.find((v) => v.voiceURI === selectedVoiceURI)
      const preferred =
        manual ||
        voices.find((v) => v.lang === 'en-IN') ||
        voices.find((v) => v.lang.startsWith('en-GB')) ||
        voices.find((v) => v.lang.startsWith('en'))
      if (preferred) utterance.voice = preferred
      utterance.onstart = () => {
        setIsPlaying(true)
        setIsPaused(false)
        setCurrentTitle(title)
        setCurrentText(cleaned)
      }
      utterance.onend = () => {
        setIsPlaying(false)
        setIsPaused(false)
      }
      utterance.onerror = () => {
        setIsPlaying(false)
        setIsPaused(false)
      }
      setCurrentTitle(title)
      setCurrentText(cleaned)
      setIsPlaying(true)
      setIsPaused(false)
      window.speechSynthesis.speak(utterance)
    },
    [isSupported, rate, voices, selectedVoiceURI, playChime],
  )

  const pause = useCallback(() => {
    if (!isSupported || !isPlaying) return
    window.speechSynthesis.pause()
    setIsPaused(true)
  }, [isSupported, isPlaying])

  const resume = useCallback(() => {
    if (!isSupported || !isPaused) return
    window.speechSynthesis.resume()
    setIsPaused(false)
  }, [isSupported, isPaused])

  return {
    isSupported,
    isPlaying,
    isPaused,
    currentTitle,
    currentText,
    rate,
    voices,
    selectedVoiceURI,
    soundFxEnabled,
    speak,
    pause,
    resume,
    stop,
    setRate,
    setSelectedVoiceURI,
    setSoundFxEnabled,
    playChime,
  }
}
