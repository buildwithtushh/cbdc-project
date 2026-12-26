import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type VoiceEngine = 'gemini' | 'browser'

export interface GeminiVoiceOption {
  id: string
  label: string
  gender: 'Female' | 'Male'
  pitchLabel: string
  style: string
  recommended?: boolean
}

export const GEMINI_VOICES: GeminiVoiceOption[] = [
  { id: 'Sulafat', label: 'Sulafat', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Warm & most human-like', recommended: true },
  { id: 'Despina', label: 'Despina', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Smooth & conversational' },
  { id: 'Aoede', label: 'Aoede', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Breezy & friendly' },
  { id: 'Erinome', label: 'Erinome', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Clear teacher tone' },
  { id: 'Callirrhoe', label: 'Callirrhoe', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Easy-going & relaxed' },
  { id: 'Kore', label: 'Kore', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Firm & confident' },
  { id: 'Vindemiatrix', label: 'Vindemiatrix', gender: 'Female', pitchLabel: 'Middle Pitch', style: 'Gentle & calm' },
  { id: 'Zephyr', label: 'Zephyr', gender: 'Female', pitchLabel: 'Higher Pitch', style: 'Bright & lively' },
  { id: 'Leda', label: 'Leda', gender: 'Female', pitchLabel: 'Higher Pitch', style: 'Youthful & light' },
  { id: 'Charon', label: 'Charon', gender: 'Male', pitchLabel: 'Lower Pitch', style: 'Calm & informative' },
  { id: 'Puck', label: 'Puck', gender: 'Male', pitchLabel: 'Middle Pitch', style: 'Upbeat & friendly' },
  { id: 'Orus', label: 'Orus', gender: 'Male', pitchLabel: 'Lower Pitch', style: 'Steady & professional' },
]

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
  isSynthesizing: boolean
  ttsNotice: string | null
  currentTitle: string
  currentText: string
  activeSegmentId: string | null
  rate: number
  pitch: number
  voiceEngine: VoiceEngine
  isGeminiVoiceReady: boolean
  geminiVoice: string
  geminiVoices: GeminiVoiceOption[]
  voices: SpeechSynthesisVoice[]
  sortedVoices: ScoredVoice[]
  selectedVoiceURI: string
  activeVoiceName: string
  activeTtsModel: string
  soundFxEnabled: boolean
  speak: (title: string, text: string) => void
  playTour: (tourTitle: string, segments: AudioTourSegment[], startIndex?: number, gapMs?: number) => void
  previewVoice: (overrideURI?: string, overrideGeminiVoice?: string, overrideEngine?: VoiceEngine) => void
  pause: () => void
  resume: () => void
  stop: () => void
  setRate: (rate: number) => void
  setPitch: (pitch: number) => void
  setVoiceEngine: (engine: VoiceEngine) => void
  setGeminiVoice: (voiceId: string) => void
  setSelectedVoiceURI: (uri: string) => void
  setSoundFxEnabled: (enabled: boolean) => void
  playChime: (freq?: number) => void
}

const VOICE_KEY = 'cbdc_voice_uri'
const ENGINE_KEY = 'cbdc_voice_engine'
const GEMINI_VOICE_KEY = 'cbdc_gemini_voice'
const RATE_KEY = 'cbdc_voice_rate'
const PITCH_KEY = 'cbdc_voice_pitch'
const SFX_KEY = 'cbdc_voice_sfx'

const ENV_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() || ''
const ENV_TTS_MODEL = (import.meta.env.VITE_GEMINI_TTS_MODEL as string | undefined)?.trim() || ''

const TTS_MODEL_CHAIN: string[] = Array.from(
  new Set(
    [
      ...(ENV_TTS_MODEL ? [ENV_TTS_MODEL] : []),
      'gemini-3.8-flash-tts',
      'gemini-3.8-flash-lite-tts',
      'gemini-3.1-flash-tts-preview',
      'gemini-2.5-flash-preview-tts',
    ].filter(Boolean),
  ),
)

const MODEL_COOLDOWN_MS = 10 * 60 * 1000 // Skip quota-exhausted models for 10 min

function buildGeminiStylePrompt(voiceName: string): string {
  const meta = GEMINI_VOICES.find((v) => v.id === voiceName)
  if (meta?.gender === 'Male') {
    return 'Read aloud in your natural warm speaking voice at a relaxed, clear teaching pace with gentle pauses. Do not add extra words:\n\n'
  }
  return 'Read aloud in your natural warm expressive voice with gentle pauses and a calm, clear, friendly teaching pace. Do not add extra words:\n\n'
}

function scoreVoice(v: SpeechSynthesisVoice): ScoredVoice {
  const name = v.name.toLowerCase()
  const lang = v.lang.toLowerCase()
  let score = 0
  let natural = false

  if (lang.startsWith('en')) score += 20
  if (lang === 'en-in') score += 22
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
  // Prefer natural warm female voices first
  if (/neerja|aria|jenny|sonia|libby|ava|samantha|veena|karen|moira|serena|kavya|heera/.test(name)) {
    score += 26
    natural = true
  } else if (/prabhat|guy|andrew|daniel|rishi/.test(name)) {
    score += 14
    natural = true
  }
  if (/espeak|david desktop|zira desktop|mark desktop|hazel desktop/.test(name)) {
    score -= 20
    natural = false
  }

  return { voice: v, natural, score }
}

function writeAscii(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i))
  }
}

function decodeBase64ToBytes(b64: string): Uint8Array {
  const binary = window.atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function inlineAudioToObjectUrl(base64Data: string, mimeType = 'audio/L16;codec=pcm;rate=24000'): string {
  const rawBytes = decodeBase64ToBytes(base64Data)
  const lowerMime = mimeType.toLowerCase()

  // Non-PCM formats (wav/mp3/ogg) can be played directly
  if (!lowerMime.includes('pcm') && !lowerMime.includes('l16')) {
    const cleanType = mimeType.split(';')[0] || 'audio/wav'
    const blob = new Blob([rawBytes.buffer as ArrayBuffer], { type: cleanType })
    return URL.createObjectURL(blob)
  }

  const rateMatch = lowerMime.match(/rate=(\d+)/)
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000
  const channels = 1
  const bitsPerSample = 16
  const byteRate = (sampleRate * channels * bitsPerSample) / 8
  const blockAlign = (channels * bitsPerSample) / 8

  const buffer = new ArrayBuffer(44 + rawBytes.byteLength)
  const view = new DataView(buffer)

  writeAscii(view, 0, 'RIFF')
  view.setUint32(4, 36 + rawBytes.byteLength, true)
  writeAscii(view, 8, 'WAVE')
  writeAscii(view, 12, 'fmt ')
  view.setUint32(16, 16, true) // PCM header size
  view.setUint16(20, 1, true) // Linear PCM format
  view.setUint16(22, channels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)
  writeAscii(view, 36, 'data')
  view.setUint32(40, rawBytes.byteLength, true)

  new Uint8Array(buffer, 44).set(rawBytes)
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
}

function splitIntoChunks(raw: string, maxLen = 190): string[] {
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

export function useSpeechNarrator(): AudioState {
  const isBrowserSpeechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const isGeminiVoiceReady = Boolean(ENV_API_KEY)
  const isSupported = isGeminiVoiceReady || isBrowserSpeechSupported

  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [ttsNotice, setTtsNotice] = useState<string | null>(null)
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentText, setCurrentText] = useState('')
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null)

  const [voiceEngine, setVoiceEngineState] = useState<VoiceEngine>(() => {
    if (typeof window === 'undefined') return isGeminiVoiceReady ? 'gemini' : 'browser'
    const saved = localStorage.getItem(ENGINE_KEY)
    if (saved === 'gemini' || saved === 'browser') return saved
    return isGeminiVoiceReady ? 'gemini' : 'browser'
  })

  const [geminiVoice, setGeminiVoiceState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'Sulafat'
    const saved = localStorage.getItem(GEMINI_VOICE_KEY)
    return GEMINI_VOICES.some((v) => v.id === saved) ? (saved as string) : 'Sulafat'
  })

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

  const [activeTtsModel, setActiveTtsModel] = useState<string>(TTS_MODEL_CHAIN[0] || 'gemini-3.8-flash-tts')

  const audioCtxRef = useRef<AudioContext | null>(null)
  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const audioCacheRef = useRef<Map<string, string>>(new Map())
  const inflightCacheRef = useRef<Map<string, Promise<string>>>(new Map())
  const modelCooldownRef = useRef<Map<string, number>>(new Map())
  const runIdRef = useRef(0)

  const setRate = useCallback((val: number) => {
    setRateState(val)
    if (audioElRef.current) {
      audioElRef.current.playbackRate = val
    }
    if (typeof window !== 'undefined') localStorage.setItem(RATE_KEY, String(val))
  }, [])

  const setPitch = useCallback((val: number) => {
    setPitchState(val)
    if (typeof window !== 'undefined') localStorage.setItem(PITCH_KEY, String(val))
  }, [])

  const setVoiceEngine = useCallback((engine: VoiceEngine) => {
    setVoiceEngineState(engine)
    setTtsNotice(null)
    if (typeof window !== 'undefined') localStorage.setItem(ENGINE_KEY, engine)
  }, [])

  const setGeminiVoice = useCallback((voiceId: string) => {
    setGeminiVoiceState(voiceId)
    setTtsNotice(null)
    if (typeof window !== 'undefined') localStorage.setItem(GEMINI_VOICE_KEY, voiceId)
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
    if (voiceEngine === 'gemini' && isGeminiVoiceReady) {
      return `Gemini · ${geminiVoice}`
    }
    const v = getPreferredVoice()
    return v ? v.name : 'System Default'
  }, [voiceEngine, isGeminiVoiceReady, geminiVoice, getPreferredVoice])

  const cancelAllPlayback = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.onended = null
      audioElRef.current.onerror = null
      audioElRef.current.pause()
      audioElRef.current.src = ''
      audioElRef.current = null
    }
    if (isBrowserSpeechSupported) {
      window.speechSynthesis.cancel()
    }
  }, [isBrowserSpeechSupported])

  useEffect(() => {
    if (isBrowserSpeechSupported) {
      const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
      loadVoices()
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
    const cacheMap = audioCacheRef.current
    return () => {
      runIdRef.current += 1
      cancelAllPlayback()
      cacheMap.forEach((url) => URL.revokeObjectURL(url))
      cacheMap.clear()
    }
  }, [isBrowserSpeechSupported, cancelAllPlayback])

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
        // Ignore autoplay restrictions
      }
    },
    [soundFxEnabled],
  )

  const fetchGeminiAudioUrl = useCallback(async (rawText: string, voiceName: string): Promise<string> => {
    const cleaned = rawText.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim()
    const cacheKey = `${voiceName}::${cleaned}`
    const cached = audioCacheRef.current.get(cacheKey)
    if (cached) return cached

    const inflight = inflightCacheRef.current.get(cacheKey)
    if (inflight) return inflight

    const task = (async () => {
      const now = Date.now()
      const candidates = TTS_MODEL_CHAIN.filter((m) => (modelCooldownRef.current.get(m) || 0) <= now)
      const modelsToTry = candidates.length > 0 ? candidates : TTS_MODEL_CHAIN
      let lastError = 'No Gemini TTS model available.'

      for (const modelName of modelsToTry) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            modelName,
          )}:generateContent`

          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': ENV_API_KEY,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: `${buildGeminiStylePrompt(voiceName)}${cleaned}` }],
                },
              ],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName,
                    },
                  },
                },
              },
            }),
          })

          if (!response.ok) {
            const errBody = await response.json().catch(() => ({}))
            const msg = errBody?.error?.message || `HTTP ${response.status}`
            lastError = `${modelName}: ${msg}`
            if (response.status === 429 || response.status === 404 || response.status === 403) {
              modelCooldownRef.current.set(modelName, Date.now() + MODEL_COOLDOWN_MS)
            }
            continue
          }

          const data = await response.json()
          const part = data?.candidates?.[0]?.content?.parts?.find(
            (p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data,
          )
          const b64: string | undefined = part?.inlineData?.data
          const mimeType: string | undefined = part?.inlineData?.mimeType

          if (!b64) {
            lastError = `${modelName}: returned no audio data`
            continue
          }

          const url = inlineAudioToObjectUrl(b64, mimeType)
          audioCacheRef.current.set(cacheKey, url)
          setActiveTtsModel(modelName)
          return url
        } catch (err) {
          lastError = err instanceof Error ? err.message : String(err)
        }
      }

      throw new Error(lastError)
    })()

    inflightCacheRef.current.set(cacheKey, task)
    try {
      return await task
    } finally {
      inflightCacheRef.current.delete(cacheKey)
    }
  }, [])

  const playUrlWithElement = useCallback(
    (url: string, currentRun: number, playbackRate: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (runIdRef.current !== currentRun) {
          resolve()
          return
        }
        const el = new Audio(url)
        el.preservesPitch = true
        el.playbackRate = playbackRate
        audioElRef.current = el

        el.onended = () => {
          if (audioElRef.current === el) audioElRef.current = null
          resolve()
        }
        el.onerror = () => {
          if (audioElRef.current === el) audioElRef.current = null
          reject(new Error('Audio playback failed'))
        }
        el.play().catch((err) => {
          if (audioElRef.current === el) audioElRef.current = null
          reject(err)
        })
      })
    },
    [],
  )

  const speakBrowserChunks = useCallback(
    (cleaned: string, currentRun: number, overrideURI?: string): Promise<void> => {
      return new Promise((resolve) => {
        if (!isBrowserSpeechSupported || runIdRef.current !== currentRun) {
          resolve()
          return
        }
        const chunks = splitIntoChunks(cleaned)
        if (chunks.length === 0) {
          resolve()
          return
        }
        const preferred = getPreferredVoice(overrideURI)

        const speakChunk = (idx: number) => {
          if (runIdRef.current !== currentRun || idx >= chunks.length) {
            resolve()
            return
          }
          const utterance = new SpeechSynthesisUtterance(chunks[idx])
          utterance.rate = rate
          utterance.pitch = pitch
          utterance.lang = preferred?.lang || 'en-IN'
          if (preferred) utterance.voice = preferred
          utterance.onend = () => {
            if (runIdRef.current !== currentRun) {
              resolve()
              return
            }
            speakChunk(idx + 1)
          }
          utterance.onerror = () => resolve()
          window.speechSynthesis.speak(utterance)
        }
        speakChunk(0)
      })
    },
    [isBrowserSpeechSupported, getPreferredVoice, rate, pitch],
  )

  const stop = useCallback(() => {
    runIdRef.current += 1
    cancelAllPlayback()
    setIsSynthesizing(false)
    setIsPlaying(false)
    setIsPaused(false)
    setActiveSegmentId(null)
  }, [cancelAllPlayback])

  const speakSingleInternal = useCallback(
    async (
      cleaned: string,
      currentRun: number,
      engineToUse: VoiceEngine,
      gVoice: string,
      overrideURI?: string,
    ) => {
      if (engineToUse === 'gemini' && isGeminiVoiceReady) {
        const chunks = splitIntoChunks(cleaned, 900)
        for (let i = 0; i < chunks.length; i++) {
          if (runIdRef.current !== currentRun) return
          const cacheKey = `${gVoice}::${chunks[i]}`
          if (!audioCacheRef.current.has(cacheKey)) {
            setIsSynthesizing(true)
          }
          try {
            const url = await fetchGeminiAudioUrl(chunks[i], gVoice)
            if (runIdRef.current !== currentRun) return
            setIsSynthesizing(false)
            setTtsNotice(null)
            // Preload next chunk in background if multi-chunk
            if (i + 1 < chunks.length) {
              void fetchGeminiAudioUrl(chunks[i + 1], gVoice).catch(() => {})
            }
            await playUrlWithElement(url, currentRun, rate)
          } catch (err) {
            if (runIdRef.current !== currentRun) return
            setIsSynthesizing(false)
            const msg = err instanceof Error ? err.message : 'Network or quota limit'
            setTtsNotice(`Gemini voice busy (${msg.slice(0, 48)}) — using browser voice`)
            await speakBrowserChunks(chunks.slice(i).join(' '), currentRun, overrideURI)
            return
          }
        }
      } else {
        setIsSynthesizing(false)
        await speakBrowserChunks(cleaned, currentRun, overrideURI)
      }
    },
    [isGeminiVoiceReady, fetchGeminiAudioUrl, playUrlWithElement, rate, speakBrowserChunks],
  )

  const speak = useCallback(
    (title: string, text: string) => {
      if (!isSupported) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      cancelAllPlayback()
      playChime(520)

      const cleaned = text.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim()
      if (!cleaned) return

      setCurrentTitle(title)
      setCurrentText(cleaned)
      setActiveSegmentId(null)
      setTtsNotice(null)
      setIsPlaying(true)
      setIsPaused(false)

      void (async () => {
        await speakSingleInternal(cleaned, currentRun, voiceEngine, geminiVoice)
        if (runIdRef.current !== currentRun) return
        setIsSynthesizing(false)
        setIsPlaying(false)
        setIsPaused(false)
      })()
    },
    [isSupported, cancelAllPlayback, playChime, speakSingleInternal, voiceEngine, geminiVoice],
  )

  const previewVoice = useCallback(
    (overrideURI?: string, overrideGeminiVoice?: string, overrideEngine?: VoiceEngine) => {
      if (!isSupported) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      cancelAllPlayback()

      const engineToUse = overrideEngine ?? voiceEngine
      const gVoice = overrideGeminiVoice ?? geminiVoice
      const voiceMeta = GEMINI_VOICES.find((v) => v.id === gVoice)
      const sample =
        engineToUse === 'gemini' && isGeminiVoiceReady
          ? `Hi! I am ${gVoice}, ${voiceMeta?.style.toLowerCase() || 'your AI guide'}. Welcome to India's Digital Rupee Studio.`
          : 'Hello! Welcome to India’s Digital Rupee CBDC Studio. Together we will walk clearly through RTSP, DTSP, and NPCI.'

      const displayLabel =
        engineToUse === 'gemini' && isGeminiVoiceReady
          ? `Gemini AI Voice · ${gVoice}`
          : `Browser Voice · ${getPreferredVoice(overrideURI)?.name || 'Default'}`

      setCurrentTitle(displayLabel)
      setCurrentText(sample)
      setActiveSegmentId(null)
      setTtsNotice(null)
      setIsPlaying(true)
      setIsPaused(false)

      void (async () => {
        await speakSingleInternal(sample, currentRun, engineToUse, gVoice, overrideURI)
        if (runIdRef.current !== currentRun) return
        setIsSynthesizing(false)
        setIsPlaying(false)
        setIsPaused(false)
      })()
    },
    [
      isSupported,
      cancelAllPlayback,
      voiceEngine,
      geminiVoice,
      isGeminiVoiceReady,
      getPreferredVoice,
      speakSingleInternal,
    ],
  )

  const playTour = useCallback(
    (tourTitle: string, segments: AudioTourSegment[], startIndex = 0, gapMs = 0) => {
      if (!isSupported || segments.length === 0) return
      runIdRef.current += 1
      const currentRun = runIdRef.current
      cancelAllPlayback()
      playChime(580)

      setTtsNotice(null)
      setIsPlaying(true)
      setIsPaused(false)

      void (async () => {
        for (let segIdx = Math.max(0, startIndex); segIdx < segments.length; segIdx++) {
          if (runIdRef.current !== currentRun) return
          const seg = segments[segIdx]
          const cleaned = seg.text.replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim()

          setCurrentTitle(`${tourTitle} · ${seg.title}`)
          setCurrentText(cleaned)
          setActiveSegmentId(seg.id)
          if (segIdx > startIndex) playChime(460)

          // Quietly prefetch next step while current Gemini clip plays!
          if (voiceEngine === 'gemini' && isGeminiVoiceReady && segIdx + 1 < segments.length) {
            const nextCleaned = segments[segIdx + 1].text
              .replace(/[`*_#]/g, '')
              .replace(/\s+/g, ' ')
              .trim()
            const firstNextChunk = splitIntoChunks(nextCleaned, 900)[0]
            if (firstNextChunk) {
              void fetchGeminiAudioUrl(firstNextChunk, geminiVoice).catch(() => {})
            }
          }

          await speakSingleInternal(cleaned, currentRun, voiceEngine, geminiVoice)
          if (runIdRef.current !== currentRun) return

          if (gapMs > 0 && segIdx + 1 < segments.length) {
            await new Promise<void>((resolve) => {
              window.setTimeout(resolve, gapMs)
            })
          }
        }

        if (runIdRef.current !== currentRun) return
        setIsSynthesizing(false)
        setIsPlaying(false)
        setIsPaused(false)
        setActiveSegmentId(null)
      })()
    },
    [
      isSupported,
      cancelAllPlayback,
      playChime,
      voiceEngine,
      isGeminiVoiceReady,
      geminiVoice,
      fetchGeminiAudioUrl,
      speakSingleInternal,
    ],
  )

  const pause = useCallback(() => {
    if (!isPlaying) return
    if (audioElRef.current) {
      audioElRef.current.pause()
      setIsPaused(true)
      return
    }
    if (isBrowserSpeechSupported) {
      window.speechSynthesis.pause()
      setIsPaused(true)
    }
  }, [isPlaying, isBrowserSpeechSupported])

  const resume = useCallback(() => {
    if (!isPaused) return
    if (audioElRef.current) {
      void audioElRef.current.play()
      setIsPaused(false)
      return
    }
    if (isBrowserSpeechSupported) {
      window.speechSynthesis.resume()
      setIsPaused(false)
    }
  }, [isPaused, isBrowserSpeechSupported])

  return {
    isSupported,
    isPlaying,
    isPaused,
    isSynthesizing,
    ttsNotice,
    currentTitle,
    currentText,
    activeSegmentId,
    rate,
    pitch,
    voiceEngine,
    isGeminiVoiceReady,
    geminiVoice,
    geminiVoices: GEMINI_VOICES,
    voices,
    sortedVoices,
    selectedVoiceURI,
    activeVoiceName,
    activeTtsModel,
    soundFxEnabled,
    speak,
    playTour,
    previewVoice,
    pause,
    resume,
    stop,
    setRate,
    setPitch,
    setVoiceEngine,
    setGeminiVoice,
    setSelectedVoiceURI,
    setSoundFxEnabled,
    playChime,
  }
}
