import { useState } from 'react'
import {
  Bell,
  BookOpen,
  Cpu,
  Download,
  GitBranch,
  LayoutDashboard,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Volume2,
  X,
} from 'lucide-react'
import type { ViewId } from '../types/cbdc'

interface SidebarProps {
  activeView: ViewId
  onSelectView: (view: ViewId) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  geminiConfigured: boolean
  isAudioPlaying: boolean
  pinned: boolean
  onTogglePin: () => void
  showInstallAction: boolean
  onOpenInstall: () => void
  onOpenNotifications: () => void
  unreadCount: number
}

const NAV_ITEMS: { id: ViewId; label: string; sub: string; icon: typeof LayoutDashboard; badge?: string }[] = [
  { id: 'overview', label: 'Command Center', sub: 'Executive overview', icon: LayoutDashboard },
  { id: 'story', label: 'Customer & Interview', sub: 'SIM binding · RBI · Pitch', icon: Smartphone, badge: 'Start' },
  { id: 'architecture', label: 'Node Architecture', sub: 'React Flow + Fullscreen', icon: Network, badge: 'Live' },
  { id: 'flows', label: 'RTSP / DTSP Flows', sub: '7 animated scenarios', icon: GitBranch, badge: 'Audio' },
  { id: 'infrastructure', label: 'Infra & Port Matrix', sub: 'PR · DR · UAT sizing', icon: Cpu },
  { id: 'compliance', label: 'RBI / NPCI & Risks', sub: 'Rules & SRS exceptions', icon: ShieldCheck },
  { id: 'commands', label: 'CLI Command Lab', sub: 'OpenShift · Fabric · DB', icon: Terminal },
  { id: 'gemini', label: 'Gemini AI Studio', sub: 'Tutor · Coach · Quiz', icon: Sparkles, badge: 'AI' },
  { id: 'glossary', label: 'Visual Glossary', sub: 'Analogies & SRS map', icon: BookOpen },
]

export function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  geminiConfigured,
  isAudioPlaying,
  pinned,
  onTogglePin,
  showInstallAction,
  onOpenInstall,
  onOpenNotifications,
  unreadCount,
}: SidebarProps) {
  const [hovered, setHovered] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const expanded = pinned || hovered || mobileOpen

  const handleHardReload = async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map((reg) => reg.unregister()))
      }
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map((key) => caches.delete(key)))
      }
    } catch {
      // Proceed to reload even if cache cleanup is blocked
    }
    const url = new URL(window.location.href)
    url.searchParams.set('view', activeView)
    url.searchParams.set('_r', String(Date.now()))
    window.location.replace(url.toString())
  }

  return (
    <>
      {/* Desktop spacer so collapsed rail doesn't shift page layout on hover */}
      <div
        className={`hidden shrink-0 transition-[width] duration-300 lg:block ${
          pinned ? 'w-[272px]' : 'w-[72px]'
        }`}
      />

      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`fixed inset-y-0 left-0 z-[75] flex h-[100dvh] flex-col bg-[#070e1d] backdrop-blur-xl transition-all duration-300 ease-out pt-safe pb-safe lg:z-50 lg:border-r lg:border-slate-800/80 lg:bg-[#080f1f]/98 ${
          mobileOpen
            ? 'inset-0 w-full translate-x-0'
            : `-translate-x-full lg:translate-x-0 ${
                expanded ? 'lg:w-[272px] lg:shadow-2xl lg:shadow-black/60' : 'lg:w-[72px]'
              }`
        }`}
      >
        {/* Brand + Close / Pin */}
        <div
          className={`flex h-[68px] shrink-0 items-center border-b border-slate-800/80 ${
            expanded ? 'justify-between px-4 sm:px-5' : 'justify-center px-0'
          }`}
        >
          <div className={`flex items-center overflow-hidden ${expanded ? 'gap-3' : 'justify-center'}`}>
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 shadow-lg shadow-cyan-500/20">
              <span className="text-lg font-extrabold text-white">e₹</span>
            </div>
            {expanded && (
              <div className="min-w-0 whitespace-nowrap">
                <div className="text-base font-extrabold tracking-tight text-white lg:text-sm">CBDC Studio</div>
                <div className="text-[11px] font-medium text-cyan-400 lg:text-[10px]">DTSP · RTSP · NPCI · RBI</div>
              </div>
            )}
          </div>

          {expanded && (
            <button
              onClick={onTogglePin}
              className="hidden shrink-0 rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300 lg:flex"
              title={pinned ? 'Collapse sidebar (hover to expand)' : 'Pin sidebar open'}
            >
              {pinned ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </button>
          )}

          {/* Full-screen Mobile Close Button */}
          <button
            onClick={onCloseMobile}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 active:scale-95 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation List */}
        <nav
          className={`flex-1 space-y-2 overflow-y-auto overflow-x-hidden py-4 lg:space-y-1.5 ${
            expanded ? 'px-4 lg:px-2.5' : 'px-0'
          }`}
        >
          {expanded && (
            <div className="whitespace-nowrap px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {mobileOpen ? 'All Learning Modules' : pinned ? 'Pinned Modules' : 'Hover Menu · Click to Open'}
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeView === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectView(item.id)
                  onCloseMobile()
                }}
                title={!expanded ? item.label : undefined}
                className={
                  expanded
                    ? `group flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.99] lg:gap-3 lg:rounded-xl lg:px-2.5 lg:py-2 ${
                        active
                          ? 'border border-cyan-500/50 bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-transparent text-white shadow-sm'
                          : 'border border-slate-800/50 bg-slate-900/40 text-slate-300 hover:bg-slate-800/70 hover:text-white lg:border-transparent lg:bg-transparent lg:text-slate-400'
                      }`
                    : `group relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-all ${
                        active
                          ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-500/15'
                          : 'border border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-cyan-300'
                      }`
                }
              >
                {!expanded && active && (
                  <span className="absolute -left-[13px] top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-cyan-400" />
                )}

                <div
                  className={
                    expanded
                      ? `relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors lg:h-9 lg:w-9 lg:rounded-lg ${
                          active
                            ? 'bg-cyan-500/25 text-cyan-200'
                            : 'bg-slate-800/80 text-slate-300 group-hover:text-cyan-300'
                        }`
                      : 'relative flex items-center justify-center'
                  }
                >
                  <Icon className={expanded ? 'h-5 w-5 lg:h-4 lg:w-4' : 'h-5 w-5'} />
                  {!expanded && item.badge && (
                    <span
                      className={`absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full ring-2 ring-[#080f1f] ${
                        item.badge === 'AI'
                          ? 'bg-indigo-400'
                          : item.badge === 'Audio'
                            ? 'bg-amber-400'
                            : item.badge === 'Start'
                              ? 'bg-cyan-400'
                              : 'bg-emerald-400'
                      }`}
                    />
                  )}
                </div>

                {expanded && (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[15px] font-semibold lg:text-sm">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold lg:px-1.5 lg:text-[9px] ${
                            item.badge === 'AI'
                              ? 'bg-indigo-500/25 text-indigo-300'
                              : item.badge === 'Audio'
                                ? 'bg-amber-500/20 text-amber-300'
                                : item.badge === 'Start'
                                  ? 'bg-cyan-500/25 text-cyan-200'
                                  : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-xs text-slate-400 lg:text-[11px] lg:text-slate-500">{item.sub}</div>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom Status & App Tools (moved neatly out of top header!) */}
        <div className="shrink-0 space-y-2 border-t border-slate-800/80 p-4 pb-16 lg:p-2.5">
          {expanded ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                {showInstallAction && (
                  <button
                    onClick={() => {
                      onCloseMobile()
                      onOpenInstall()
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 px-2.5 py-2 text-[11px] font-bold text-emerald-200 hover:brightness-110"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Install App
                  </button>
                )}
                <button
                  onClick={() => {
                    onCloseMobile()
                    onOpenNotifications()
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/40 ${
                    showInstallAction ? '' : 'col-span-2'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5 text-cyan-400" />
                  Alerts {unreadCount > 0 ? `(${unreadCount})` : ''}
                </button>
              </div>
              <div className="flex items-center justify-between whitespace-nowrap rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  Gemini AI
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    geminiConfigured ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700/70 text-slate-300'
                  }`}
                >
                  {geminiConfigured ? 'Live' : 'Offline'}
                </span>
              </div>
              <div className="flex items-center justify-between whitespace-nowrap rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <Volume2 className={`h-3.5 w-3.5 ${isAudioPlaying ? 'text-amber-400' : 'text-slate-500'}`} />
                  Audio
                </span>
                <span className="text-[10px] font-semibold text-slate-300">
                  {isAudioPlaying ? 'Speaking...' : 'Ready'}
                </span>
              </div>
              <button
                onClick={() => void handleHardReload()}
                disabled={isRefreshing}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-60"
                title="Clear cached files & fetch the latest version"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Updating...' : 'Hard Reload / Get Latest'}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                  geminiConfigured
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-slate-900 text-indigo-400'
                }`}
                title={geminiConfigured ? 'Gemini AI: Live' : 'Gemini AI: Offline'}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                  isAudioPlaying
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-300 animate-pulse'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
                title={isAudioPlaying ? 'Audio Playing' : 'Audio Ready'}
              >
                <Volume2 className="h-3.5 w-3.5" />
              </div>
              <button
                onClick={() => void handleHardReload()}
                disabled={isRefreshing}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-60"
                title="Hard Reload / Get Latest"
                aria-label="Hard reload and fetch latest version"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
