import { useEffect, useRef, useState } from 'react'
import { Menu, Sparkles, Volume2, WifiOff } from 'lucide-react'
import { ArchitectureView } from './components/ArchitectureView'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { BlueprintModal } from './components/BlueprintModal'
import { CommandLabView } from './components/CommandLabView'
import { ComplianceView } from './components/ComplianceView'
import { CustomerStoryView } from './components/CustomerStoryView'
import { FlowSimulatorView } from './components/FlowSimulatorView'
import { GeminiStudioView } from './components/GeminiStudioView'
import { GlossaryView } from './components/GlossaryView'
import { InfrastructureView } from './components/InfrastructureView'
import { InstallAppModal } from './components/InstallAppModal'
import { MobileBottomNav } from './components/MobileBottomNav'
import { NotificationsDrawer, type AppAlert } from './components/NotificationsDrawer'
import { OverviewView } from './components/OverviewView'
import { Sidebar } from './components/Sidebar'
import { useGemini } from './hooks/useGemini'
import { usePWA } from './hooks/usePWA'
import { useSpeechNarrator } from './hooks/useSpeechNarrator'
import type { ViewId } from './types/cbdc'

const VIEW_META: Record<ViewId, { title: string; subtitle: string }> = {
  overview: { title: 'CBDC Command Center', subtitle: 'Executive Architecture & Learning Dashboard' },
  story: { title: 'Customer & Interview Guide', subtitle: 'SIM Binding · RBI Token Issuance · 5-Layer Map · Pitch' },
  architecture: { title: 'On-Premise Node Architecture', subtitle: 'Interactive React Flow Canvas · NPCI ↔ Bank A' },
  flows: { title: 'RTSP & DTSP Flow Simulator', subtitle: 'Animated Step-by-Step End-to-End Transactions' },
  infrastructure: { title: 'Infrastructure, Sizing & Ports', subtitle: 'DC PROD · DR · UAT · SAN Storage · Firewall Matrix' },
  compliance: { title: 'RBI, NPCI & SRS Exceptions', subtitle: 'Regulatory Readiness, Security Zones & Workarounds' },
  commands: { title: 'CLI Command Lab', subtitle: 'RHEL 8.5 · OpenShift · Fabric · DB · Velero · HSM' },
  gemini: { title: 'Gemini AI Studio & Quiz', subtitle: 'AI Architecture Tutor · Interview Coach · 18 MCQs' },
  glossary: { title: 'Visual Glossary & Analogies', subtitle: 'Every CBDC, DLT & Banking Term Simplified' },
}

const INITIAL_ALERTS: AppAlert[] = [
  {
    id: 'al-1',
    title: 'SIM Binding Flow Ready',
    body: 'Learn the 8-step onboarding flow including Silent Outbound SMS to VMN & SIM-swap auto-lock.',
    time: 'New',
    targetView: 'story',
    read: false,
  },
  {
    id: 'al-2',
    title: 'Full-Screen Architecture Map',
    body: 'Inspect all 15 NPCI & Bank A nodes, whitelisted ports & failure recoveries in full screen.',
    time: 'Tip',
    targetView: 'architecture',
    read: false,
  },
  {
    id: 'al-3',
    title: 'SRS OpenShift Exceptions',
    body: 'Review MariaDB Galera, KeyDB Active Replication & RabbitMQ Federation workarounds before interviews.',
    time: 'Reminder',
    targetView: 'compliance',
    read: false,
  },
  {
    id: 'al-4',
    title: 'Take the 18-MCQ Mastery Quiz',
    body: 'Test your knowledge across Ports 30000–30028, RTSP 443/7443, DC/DR sizing & RBI policy.',
    time: 'Practice',
    targetView: 'gemini',
    read: true,
  },
]

const VALID_VIEWS: ViewId[] = [
  'overview',
  'story',
  'architecture',
  'flows',
  'infrastructure',
  'compliance',
  'commands',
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
  const [notifOpen, setNotifOpen] = useState(false)
  const [alerts, setAlerts] = useState<AppAlert[]>(INITIAL_ALERTS)
  const [sidebarPinned, setSidebarPinned] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('cbdc_sidebar_pinned') === 'true'
  })
  const [pendingPrompt, setPendingPrompt] = useState<{ prompt: string; context: string; id: number } | null>(null)
  const promptIdRef = useRef(1)

  const pwa = usePWA()
  const audio = useSpeechNarrator()
  const gemini = useGemini()

  // Do NOT show install popup initially — user can open it anytime from Sidebar footer
  const [installModalOpen, setInstallModalOpen] = useState<boolean>(false)

  useEffect(() => {
    if (pwa.isStandalone) {
      queueMicrotask(() => setInstallModalOpen(false))
    }
  }, [pwa.isStandalone])

  const unreadCount = alerts.filter((a) => !a.read).length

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

  const handleMarkRead = (view: ViewId, id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)))
    handleSelectView(view)
  }

  const meta = VIEW_META[activeView]

  return (
    <div className="flex min-h-screen bg-[#060b16] text-slate-100 grid-bg">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        geminiConfigured={gemini.isConfigured}
        isAudioPlaying={audio.isPlaying && !audio.isPaused}
        pinned={sidebarPinned}
        onTogglePin={toggleSidebarPin}
        showInstallAction={!pwa.isStandalone}
        onOpenInstall={() => setInstallModalOpen(true)}
        onOpenNotifications={() => setNotifOpen(true)}
        unreadCount={unreadCount}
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
                <p className="hidden truncate text-[11px] text-slate-400 sm:block">{meta.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => {
                  if (audio.isPlaying) audio.stop()
                  else
                    audio.speak(
                      meta.title,
                      `You are viewing ${meta.title}. ${meta.subtitle}. Tap any node, flow step, or interview answer to listen.`,
                    )
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 active:scale-95 hover:bg-amber-500/25"
                title="Toggle voice guide"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{audio.isPlaying ? 'Stop Audio' : 'Voice Guide'}</span>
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
          {activeView === 'overview' && (
            <OverviewView
              onNavigate={handleSelectView}
              onOpenBlueprint={() => setBlueprintOpen(true)}
              audio={audio}
            />
          )}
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
          {activeView === 'commands' && <CommandLabView audio={audio} />}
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
      <NotificationsDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        pwa={pwa}
        alerts={alerts}
        onMarkAllRead={() => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))}
        onSelectAlert={handleMarkRead}
        onOpenInstall={() => setInstallModalOpen(true)}
      />
    </div>
  )
}
