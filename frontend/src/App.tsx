import { useEffect, useRef, useState } from 'react'
import { Menu, Sparkles, Volume2, WifiOff } from 'lucide-react'
import { ArchitectureView } from './components/ArchitectureView'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { BlueprintModal } from './components/BlueprintModal'
import { CBDCSimulatorView } from './components/CBDCSimulatorView'
import { ComplianceView } from './components/ComplianceView'
import { CustomerStoryView } from './components/CustomerStoryView'
import { FlowSimulatorView } from './components/FlowSimulatorView'
import { GeminiStudioView } from './components/GeminiStudioView'
import { GlossaryView } from './components/GlossaryView'
import { InfrastructureView } from './components/InfrastructureView'
import { InstallAppModal } from './components/InstallAppModal'
import { MobileBottomNav } from './components/MobileBottomNav'
import { OverviewView } from './components/OverviewView'
import { SettingsModal } from './components/SettingsModal'
import { Sidebar } from './components/Sidebar'
import { VisitorGateModal } from './components/VisitorGateModal'
import { useGemini } from './hooks/useGemini'
import { usePWA } from './hooks/usePWA'
import { useSpeechNarrator } from './hooks/useSpeechNarrator'
import { FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS } from './data/fullArchAudio'
import { isVisitorSkipped, loadVisitorProfile, saveVisitorProfile, type VisitorProfile } from './utils/visitorNotify'
import type { ViewId } from './types/cbdc'

const VIEW_META: Record<ViewId, { title: string; subtitle: string }> = {
  overview: { title: 'CBDC Command Center', subtitle: 'Executive Architecture & Learning Dashboard' },
  simulator: { title: 'Live e₹ App Simulator', subtitle: 'Onboard · SIM Bind · Load · Send (UTXO) · Receive · Redeem' },
  story: { title: 'Customer & Flows Guide', subtitle: 'SIM Binding · RBI Token Issuance · 5-Layer Map · 7 Flows' },
  architecture: { title: 'CBDC HA Architecture — RTSP & DTSP', subtitle: 'RTSP Multi-Node HA · DTSP 5-Peer HA · rCBDC / wCBDC / UTXO' },
  flows: { title: 'RTSP & DTSP Flow Simulator', subtitle: 'Animated Step-by-Step End-to-End Transactions' },
  infrastructure: { title: 'Infrastructure, Sizing & Ports', subtitle: 'DC PROD · DR · UAT · SAN Storage · Firewall Matrix' },
  compliance: { title: 'RBI, NPCI & SRS Exceptions', subtitle: 'Regulatory Readiness, Security Zones & Workarounds' },
  gemini: { title: 'Gemini AI Studio & Quiz', subtitle: 'AI Architecture Tutor · 18 MCQs' },
  glossary: { title: 'Visual Glossary & Analogies', subtitle: 'Every CBDC, DLT & Banking Term Simplified' },
}

const VALID_VIEWS: ViewId[] = [
  'overview',
  'simulator',
  'story',
  'architecture',
  'flows',
  'infrastructure',
  'compliance',
  'gemini',
  'glossary',
]

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>(() => {
    if (typeof window === 'undefined') return 'overview'
    const param = new URLSearchParams(window.location.search).get('view') as ViewId | null
    return param && VALID_VIEWS.includes(param) ? param : 'overview'
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [blueprintOpen, setBlueprintOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [theme, setTheme] = useState<'night' | 'day'>(() => {
    if (typeof window === 'undefined') return 'night'
    return localStorage.getItem('cbdc_theme') === 'day' ? 'day' : 'night'
  })
  const [readingMode, setReadingMode] = useState<'normal' | 'comfort'>(() => {
    if (typeof window === 'undefined') return 'comfort'
    return localStorage.getItem('cbdc_reading_mode') === 'normal' ? 'normal' : 'comfort'
  })
  const [sidebarPinned, setSidebarPinned] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('cbdc_sidebar_pinned') === 'true'
  })
  const [userProfile, setUserProfile] = useState<VisitorProfile>(() => loadVisitorProfile())
  const [visitorGateOpen, setVisitorGateOpen] = useState<boolean>(
    () => !loadVisitorProfile().name.trim() && !isVisitorSkipped(),
  )
  const [pendingPrompt, setPendingPrompt] = useState<{ prompt: string; context: string; id: number } | null>(null)
  const promptIdRef = useRef(1)

  const pwa = usePWA()
  const audio = useSpeechNarrator()
  const gemini = useGemini()

  // Do NOT show install popup initially — user can open it anytime from Sidebar footer
  const [installModalOpen, setInstallModalOpen] = useState<boolean>(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('cbdc_theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.reading = readingMode
    localStorage.setItem('cbdc_reading_mode', readingMode)
  }, [readingMode])

  useEffect(() => {
    if (pwa.isStandalone) {
      queueMicrotask(() => setInstallModalOpen(false))
    }
  }, [pwa.isStandalone])

  const handleChangeUserProfile = (profile: VisitorProfile) => {
    const clean = saveVisitorProfile(profile)
    setUserProfile(clean)
  }

  const toggleSidebarPin = () => {
    pwa.vibrate(15)
    setSidebarPinned((prev) => {
      const next = !prev
      if (typeof window !== 'undefined') localStorage.setItem('cbdc_sidebar_pinned', String(next))
      return next
    })
  }

  const handleSelectView = (view: ViewId) => {
    pwa.vibrate(12)
    setActiveView(view)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAskGemini = (prompt: string, context: string) => {
    promptIdRef.current += 1
    setPendingPrompt({ prompt, context, id: promptIdRef.current })
    handleSelectView('gemini')
  }

  const meta = VIEW_META[activeView]

  return (
    <div className="flex min-h-screen bg-[#060b16] text-slate-100 grid-bg">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        pinned={sidebarPinned}
        onTogglePin={toggleSidebarPin}
        showInstallAction={!pwa.isStandalone}
        onOpenInstall={() => setInstallModalOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        userName={userProfile.name.trim() || undefined}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Offline Banner */}
        {!pwa.isOnline && (
          <div className="flex items-center justify-center gap-2 border-b border-amber-500/40 bg-amber-500/20 px-4 py-1.5 text-[11px] font-bold text-amber-200">
            <WifiOff className="h-3.5 w-3.5" />
            Offline Mode — Serving cached CBDC architecture & guides seamlessly
          </div>
        )}

        {/* Unified Sticky Top Header + Mobile Quick Nav (clears Netlify bottom-right badge!) */}
        <div className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060b16]/92 backdrop-blur-xl">
          <header className="flex items-center justify-between gap-2 px-3 py-2.5 pt-safe sm:px-6 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                onClick={() => {
                  pwa.vibrate(15)
                  setMobileOpen(true)
                }}
                className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 active:scale-95 hover:text-white lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-[11px] text-slate-400 sm:block">
                  {userProfile.name.trim() ? `Welcome, ${userProfile.name.trim()} · ${meta.subtitle}` : meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => {
                  if (audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE)) {
                    audio.stop()
                  } else {
                    if (activeView !== 'architecture') handleSelectView('architecture')
                    audio.playTour(FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS, 0)
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold active:scale-95 transition ${
                  audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE)
                    ? 'border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                    : 'border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
                title="Play Live Guided Tour — highlights & zooms every component while explaining"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE) ? 'Stop Tour' : 'Voice Guide'}
                </span>
              </button>

              <button
                onClick={() => handleSelectView('gemini')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 active:scale-95 hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{gemini.isConfigured ? 'Gemini Live' : 'Ask Gemini'}</span>
              </button>
            </div>
          </header>

          <MobileBottomNav
            activeView={activeView}
            onSelectView={handleSelectView}
            onVibrate={() => pwa.vibrate(14)}
          />
        </div>

        {/* Active View */}
        <main className="mx-auto w-full max-w-[1560px] flex-1 px-3 pt-4 pb-20 sm:px-6 sm:pt-5">
          {/* Sub-view switcher for merged "App Simulator & Flows" sidebar item */}
          {(activeView === 'simulator' || activeView === 'story' || activeView === 'flows') && (
            <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#081021]/90 p-1.5 w-fit max-w-full">
              {(
                [
                  { id: 'simulator', label: 'Live e₹ App Simulator' },
                  { id: 'story', label: 'Customer Guide, SIM Binding & RBI' },
                  { id: 'flows', label: '7 Animated RTSP / DTSP Flows' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleSelectView(tab.id)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    activeView === tab.id
                      ? 'bg-gradient-to-r from-cyan-500/25 to-emerald-500/20 text-cyan-200 border border-cyan-500/45'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Sub-view switcher for merged "Infra, Rules & Glossary" sidebar item */}
          {(activeView === 'infrastructure' ||
            activeView === 'compliance' ||
            activeView === 'glossary') && (
            <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#081021]/90 p-1.5 w-fit max-w-full">
              {(
                [
                  { id: 'infrastructure', label: 'Infra & Ports' },
                  { id: 'compliance', label: 'RBI / NPCI & Risks' },
                  { id: 'glossary', label: 'Glossary' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleSelectView(tab.id)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    activeView === tab.id
                      ? 'bg-gradient-to-r from-cyan-500/25 to-emerald-500/20 text-cyan-200 border border-cyan-500/45'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          {activeView === 'overview' && (
            <OverviewView
              onNavigate={handleSelectView}
              onOpenBlueprint={() => setBlueprintOpen(true)}
              audio={audio}
            />
          )}
          {activeView === 'simulator' && <CBDCSimulatorView audio={audio} />}
          {activeView === 'story' && (
            <CustomerStoryView
              audio={audio}
              onNavigate={handleSelectView}
              onAskGemini={handleAskGemini}
            />
          )}
          {activeView === 'architecture' && (
            <ArchitectureView
              audio={audio}
              onOpenBlueprint={() => setBlueprintOpen(true)}
              onAskGemini={handleAskGemini}
            />
          )}
          {activeView === 'flows' && (
            <FlowSimulatorView audio={audio} onAskGemini={handleAskGemini} />
          )}
          {activeView === 'infrastructure' && <InfrastructureView />}
          {activeView === 'compliance' && (
            <ComplianceView audio={audio} onAskGemini={handleAskGemini} />
          )}
          {activeView === 'gemini' && (
            <GeminiStudioView
              audio={audio}
              gemini={gemini}
              pendingPrompt={pendingPrompt}
              onClearPending={() => setPendingPrompt(null)}
            />
          )}
          {activeView === 'glossary' && <GlossaryView audio={audio} />}
        </main>
      </div>

      <AudioPlayerBar audio={audio} />
      <BlueprintModal open={blueprintOpen} onClose={() => setBlueprintOpen(false)} />
      <InstallAppModal open={installModalOpen} pwa={pwa} onClose={() => setInstallModalOpen(false)} />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        audio={audio}
        pwa={pwa}
        userProfile={userProfile}
        onChangeUserProfile={handleChangeUserProfile}
        theme={theme}
        onChangeTheme={setTheme}
        readingMode={readingMode}
        onChangeReadingMode={setReadingMode}
      />
      <VisitorGateModal
        open={visitorGateOpen}
        initialProfile={userProfile}
        onComplete={(profile) => {
          setUserProfile(profile)
          setVisitorGateOpen(false)
        }}
        onSkip={() => setVisitorGateOpen(false)}
      />
    </div>
  )
}
