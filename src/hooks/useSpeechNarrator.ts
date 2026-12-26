import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface AudioTourSegment {
  id: string
  title: string
  text: string
}

export interface ScoredVoice {
  voice: SpeechSynthesisVoice
  natural: boolean
  score: number
}

export interface AudioState {
  isSupported: boolean
  isPlaying: boolean
  isPaused: boolean
  currentTitle: string
  currentText: string
  activeSegmentId: string | null
  rate: number
  pitch: number
  voices: SpeechSynthesisVoice[]
  sortedVoices: ScoredVoice[]
  selectedVoiceURI: string
  activeVoiceName: string
  soundFxEnabled: boolean
  speak: (title: string, text: string) => void
  playTour: (tourTitle: string, segments: AudioTourSegment[], startIndex?: number, gapMs?: number) => void
  previewVoice: (overrideURI?: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  setRate: (rate: number) => void
  setPitch: (pitch: number) => void
  setSelectedVoiceURI: (uri: string) => void
  setSoundFxEnabled: (enabled: boolean) => void
  playChime: (freq?: number) => void
}

const VOICE_KEY = 'cbdc_voice_uri'
const RATE_KEY = 'cbdc_voice_rate'
const PITCH_KEY = 'cbdc_voice_pitch'
const SFX_KEY = 'cbdc_voice_sfx'

function scoreVoice(v: SpeechSynthesisVoice): ScoredVoice {
  const name = v.name.toLowerCase()
  const lang = v.lang.toLowerCase()
  let score = 0
  let natural = false

  if (lang.startsWith('en')) score += 20
  if (lang === 'en-in') score += 18
  else if (lang === 'en-gb') score += 14
  else if (lang === 'en-us') score += 12

  if (
    name.includes('natural') ||
    name.includes('neural') ||
    name.includes('online') ||
    name.includes('enhanced') ||
    name.includes('premium')
  ) {
    score += 50
    natural = true
  }
  if (name.includes('google')) {
    score += 28
    natural = true
  }
  if (
    /neerja|prabhat|aria|sonia|libby|guy|jenny|ava|andrew|samantha|daniel|karen|rishi|veena|moira|serena/.test(name)
  ) {
    score += 18
    natural = true
  }
  // Deprioritize older robotic desktop voices
  if (/espeak|david desktop|zira desktop|mark desktop|hazel desktop/.test(name)) {
    score -= 20
    natural = false
  }

  return { voice: v, natural, score }
}

export function useSpeechNarrator(): AudioState {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentText, setCurrentText] = useState('')
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null)
  const [rate, setRateState] = useState<number>(() => {
    if (typeof window === 'undefined') return 0.98
    const saved = Number(localStorage.getItem(RATE_KEY))
    return Number.isFinite(saved) && saved >= 0.7 && saved <= 1.8 ? saved : 0.98
  })
  const [pitch, setPitchState] = useState<number>(() => {
    if (typeof window === 'undefined') return 1.0
    const saved = Number(localStorage.getItem(PITCH_KEY))
    return Number.isFinite(saved) && saved >= 0.8 && saved <= 1.25 ? saved : 1.0
  })
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoiceURI, setSelectedVoiceURIState] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    return localStorage.getItem(VOICE_KEY) || ''
  })
  const [soundFxEnabled, setSoundFxEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    return localStorage.getItem(SFX_KEY) !== 'false'
  })
  const audioCtxRef = useRef<AudioContext | null>(null)
  const runIdRef = useRef(0)

  const setRate = useCallback((val: number) => {
    setRateState(val)
    if (typeof window !== 'undefined') localStorage.setItem(RATE_KEY, String(val))
  }, [])

  const setPitch = useCallback((val: number) => {
    setPitchState(val)
    if (typeof window !== 'undefined') localStorage.setItem(PITCH_KEY, String(val))
  }, [])

  const setSelectedVoiceURI = useCallback((uri: string) => {
    setSelectedVoiceURIState(uri)
    if (typeof window !== 'undefined') {
      if (uri) localStorage.setItem(VOICE_KEY, uri)
      else localStorage.removeItem(VOICE_KEY)
    }
  }, [])

  const setSoundFxEnabled = useCallback((enabled: boolean) => {
    setSoundFxEnabledState(enabled)
    if (typeof window !== 'undefined') localStorage.setItem(SFX_KEY, String(enabled))
  }, [])

  const sortedVoices = useMemo<ScoredVoice[]>(() => {
    return voices
      .filter((v) => v.lang.toLowerCase().startsWith('en') || v.lang.toLowerCase().startsWith('hi'))
      .map(scoreVoice)
      .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name))
  }, [voices])

  const getPreferredVoice = useCallback(
    (overrideURI?: string) => {
      const targetURI = overrideURI ?? selectedVoiceURI
      if (targetURI) {
        const manual = voices.find((v) => v.voiceURI === targetURI)
        if (manual) return manual
      }
      if (sortedVoices.length > 0) return sortedVoices[0].voice
      return voices[0]
    },
    [voices, sortedVoices, selectedVoiceURI],
  )

  const activeVoiceName = useMemo(() => {
    const v = getPreferredVoice()
    return v ? v.name : 'System Default'
  }, [getPreferredVoice])

  const splitIntoChunks = (raw: string, maxLen = 190): string[] => {
    const sentences = raw
      .replace(/[`*_#]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .split(/(?<=[.!?])\s+/)
      .filter(Boolean)

    const chunks: string[] = []
    let buffer = ''
    for (const sentence of sentences) {
      if ((buffer + ' ' + sentence).trim().length <= maxLen) {
        buffer = (buffer + ' ' + sentence).trim()
      } else {
        if (buffer) chunks.push(buffer)
        if (sentence.length <= maxLen) {
          buffer = sentence
        } else {
          const parts = sentence.split(/(?<=[,;:])\s+/)
          let sub = ''
          for (const p of parts) {
            if ((sub + ' ' + p).trim().length <= maxLen) sub = (sub + ' ' + p).trim()
            else {
              if (sub) chunks.push(sub)
              sub = p
            }
          }
          buffer = sub
        }
      }
    }
    if (buffer) chunks.push(buffer)
    return chunks
  }

  useEffect(() => {
    if (!isSupported) return
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
    return () => {
      runIdRef.current += 1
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
    runIdRef.current += 1
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setIsPaused(false)
    setActiveSegmentId(null)
  }, [isSupported])

  const speak = useCallback(
    (title: string, text: string) => {
      if (!isSupported) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      window.speechSynthesis.cancel()
      playChime(520)

      const cleaned = text.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim()
      const chunks = splitIntoChunks(cleaned)
      if (chunks.length === 0) return

      const preferred = getPreferredVoice()
      setCurrentTitle(title)
      setCurrentText(cleaned)
      setActiveSegmentId(null)
      setIsPlaying(true)
      setIsPaused(false)

      const speakChunk = (index: number) => {
        if (runIdRef.current !== currentRun) return
        if (index >= chunks.length) {
          setIsPlaying(false)
          setIsPaused(false)
          return
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index])
        utterance.rate = rate
        utterance.pitch = pitch
        utterance.lang = preferred?.lang || 'en-IN'
        if (preferred) utterance.voice = preferred
        utterance.onend = () => {
          if (runIdRef.current !== currentRun) return
          speakChunk(index + 1)
        }
        utterance.onerror = () => {
          if (runIdRef.current !== currentRun) return
          setIsPlaying(false)
          setIsPaused(false)
        }
        window.speechSynthesis.speak(utterance)
      }

      speakChunk(0)
    },
    [isSupported, rate, pitch, getPreferredVoice, playChime],
  )

  const previewVoice = useCallback(
    (overrideURI?: string) => {
      if (!isSupported) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      window.speechSynthesis.cancel()
      const preferred = getPreferredVoice(overrideURI)
      const sample =
        'Hello! Welcome to India’s Digital Rupee CBDC Studio. Together we will walk cleanly through RTSP, DTSP, and NPCI.'
      const utterance = new SpeechSynthesisUtterance(sample)
      utterance.rate = rate
      utterance.pitch = pitch
      utterance.lang = preferred?.lang || 'en-IN'
      if (preferred) utterance.voice = preferred
      utterance.onstart = () => {
        if (runIdRef.current !== currentRun) return
        setCurrentTitle(`Voice Preview · ${preferred?.name || 'Default'}`)
        setCurrentText(sample)
        setActiveSegmentId(null)
        setIsPlaying(true)
        setIsPaused(false)
      }
      utterance.onend = () => {
        if (runIdRef.current !== currentRun) return
        setIsPlaying(false)
        setIsPaused(false)
      }
      utterance.onerror = () => {
        if (runIdRef.current !== currentRun) return
        setIsPlaying(false)
        setIsPaused(false)
      }
      window.speechSynthesis.speak(utterance)
    },
    [isSupported, rate, pitch, getPreferredVoice],
  )

  const playTour = useCallback(
    (tourTitle: string, segments: AudioTourSegment[], startIndex = 0, gapMs = 0) => {
      if (!isSupported || segments.length === 0) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      window.speechSynthesis.cancel()
      playChime(580)

      const preferred = getPreferredVoice()
      setIsPlaying(true)
      setIsPaused(false)

      const speakSegment = (segIdx: number) => {
        if (runIdRef.current !== currentRun) return
        if (segIdx >= segments.length) {
          setIsPlaying(false)
          setIsPaused(false)
          setActiveSegmentId(null)
          return
        }
        const seg = segments[segIdx]
        const cleaned = seg.text.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim()
        const chunks = splitIntoChunks(cleaned)

        setCurrentTitle(`${tourTitle} · ${seg.title}`)
        setCurrentText(cleaned)
        setActiveSegmentId(seg.id)
        if (segIdx > startIndex) playChime(460)

        const speakChunk = (cIdx: number) => {
          if (runIdRef.current !== currentRun) return
          if (cIdx >= chunks.length) {
            if (gapMs > 0 && segIdx + 1 < segments.length) {
              window.setTimeout(() => {
                if (runIdRef.current !== currentRun) return
                speakSegment(segIdx + 1)
              }, gapMs)
            } else {
              speakSegment(segIdx + 1)
            }
            return
          }
          const utterance = new SpeechSynthesisUtterance(chunks[cIdx])
          utterance.rate = rate
          utterance.pitch = pitch
          utterance.lang = preferred?.lang || 'en-IN'
          if (preferred) utterance.voice = preferred
          utterance.onend = () => {
            if (runIdRef.current !== currentRun) return
            speakChunk(cIdx + 1)
          }
          utterance.onerror = () => {
            if (runIdRef.current !== currentRun) return
            setIsPlaying(false)
            setIsPaused(false)
            setActiveSegmentId(null)
          }
          window.speechSynthesis.speak(utterance)
        }

        speakChunk(0)
      }

      speakSegment(Math.max(0, startIndex))
    },
    [isSupported, rate, pitch, getPreferredVoice, playChime],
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
    activeSegmentId,
    rate,
    pitch,
    voices,
    sortedVoices,
    selectedVoiceURI,
    activeVoiceName,
    soundFxEnabled,
    speak,
    playTour,
    previewVoice,
    pause,
    resume,
    stop,
    setRate,
    setPitch,
    setSelectedVoiceURI,
    setSoundFxEnabled,
    playChime,
  }
}
