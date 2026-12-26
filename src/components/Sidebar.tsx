import { useState } from 'react'
import {
  Cpu,
  Download,
  GitBranch,
  LayoutDashboard,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import type { ViewId } from '../types/cbdc'

interface SidebarProps {
  activeView: ViewId
  onSelectView: (view: ViewId) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  pinned: boolean
  onTogglePin: () => void
  showInstallAction: boolean
  onOpenInstall: () => void
  onOpenSettings: () => void
  userName?: string
}

interface NavGroup {
  id: ViewId
  matchViews: ViewId[]
  label: string
  sub: string
  icon: typeof LayoutDashboard
  badge?: string
}

const NAV_ITEMS: NavGroup[] = [
  {
    id: 'overview',
    matchViews: ['overview'],
    label: 'Home',
    sub: 'Overview & quick launch',
    icon: LayoutDashboard,
  },
  {
    id: 'architecture',
    matchViews: ['architecture'],
    label: 'Architecture',
    sub: 'RTSP + DTSP + NPCI + UTXO',
    icon: Network,
    badge: 'Live',
  },
  {
    id: 'simulator',
    matchViews: ['simulator', 'story', 'flows'],
    label: 'App Simulator & Flows',
    sub: 'Live e₹ Phone · SIM · 7 Flows',
    icon: GitBranch,
    badge: 'Try',
  },
  {
    id: 'infrastructure',
    matchViews: ['infrastructure', 'compliance', 'commands', 'glossary'],
    label: 'Infra, Rules & CLI',
    sub: 'Ports · RBI · CLI · Glossary',
    icon: Cpu,
  },
  {
    id: 'gemini',
    matchViews: ['gemini'],
    label: 'Gemini AI & Quiz',
    sub: 'AI Tutor & 18 MCQs',
    icon: Sparkles,
    badge: 'AI',
  },
]

function SingleTooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute left-full top-1/2 z-[100] ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950/95 px-2.5 py-1.5 text-xs font-bold text-white opacity-0 shadow-xl shadow-black/60 transition-opacity duration-150 group-hover:opacity-100">
      <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b border-l border-slate-700 bg-slate-950" />
      {label}
    </span>
  )
}

export function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  pinned,
  onTogglePin,
  showInstallAction,
  onOpenInstall,
  onOpenSettings,
  userName,
}: SidebarProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const expanded = pinned || mobileOpen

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
      {/* Desktop spacer matching exact fixed rail width */}
      <div
        className={`hidden shrink-0 transition-[width] duration-300 lg:block ${
          pinned ? 'w-[256px]' : 'w-[72px]'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-[75] flex h-[100dvh] flex-col bg-[#070e1d] backdrop-blur-xl transition-all duration-300 ease-out pt-safe pb-safe lg:z-50 lg:border-r lg:border-slate-800/80 lg:bg-[#080f1f]/98 ${
          mobileOpen
            ? 'inset-0 w-full translate-x-0'
            : `-translate-x-full lg:translate-x-0 ${
                expanded ? 'lg:w-[256px] lg:shadow-2xl lg:shadow-black/60' : 'lg:w-[72px]'
              }`
        }`}
      >
        {/* Brand + Close / Pin */}
        <div
          className={`flex h-[68px] shrink-0 items-center border-b border-slate-800/80 ${
            expanded ? 'justify-between px-4' : 'justify-center px-0'
          }`}
        >
          <div className={`flex items-center overflow-hidden ${expanded ? 'gap-3' : 'justify-center'}`}>
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 shadow-lg shadow-cyan-500/20">
              <span className="text-lg font-extrabold text-white">e₹</span>
            </div>
            {expanded && (
              <div className="min-w-0 whitespace-nowrap">
                <div className="text-base font-extrabold tracking-tight text-white lg:text-sm">CBDC Studio</div>
                <div className="text-[11px] font-medium text-cyan-400 lg:text-[10px]">
                  {userName ? `Hi, ${userName}` : 'DTSP · RTSP · NPCI · RBI'}
                </div>
              </div>
            )}
          </div>

          {expanded && (
            <button
              onClick={onTogglePin}
              className="hidden shrink-0 rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300 lg:flex"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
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

        {/* Expand Menu Button at TOP (desktop collapsed rail only) */}
        {!expanded && (
          <div className="hidden justify-center border-b border-slate-800/60 py-2.5 lg:flex">
            <button
              onClick={onTogglePin}
              aria-label="Expand menu"
              className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-cyan-500/45 hover:text-cyan-200"
            >
              <PanelLeftOpen className="h-4 w-4" />
              <SingleTooltip label="Expand Menu" />
            </button>
          </div>
        )}

        {/* Navigation List (5 Merged Clean Options — Never Expands on Hover!) */}
        <nav
          className={`flex-1 space-y-2 py-4 ${
            expanded ? 'overflow-y-auto px-4 lg:px-2.5' : 'overflow-visible px-0'
          }`}
        >
          {expanded && (
            <div className="whitespace-nowrap px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {mobileOpen ? 'Menu' : 'Pinned Modules'}
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = item.matchViews.includes(activeView)
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectView(item.id)
                  onCloseMobile()
                }}
                aria-label={item.label}
                className={
                  expanded
                    ? `group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.99] lg:rounded-xl lg:px-2.5 lg:py-2.5 ${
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
                          : item.badge === 'Flow'
                            ? 'bg-cyan-400'
                            : 'bg-emerald-400'
                      }`}
                    />
                  )}
                </div>

                {expanded ? (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[15px] font-semibold lg:text-sm">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold lg:px-1.5 lg:text-[9px] ${
                            item.badge === 'AI'
                              ? 'bg-indigo-500/25 text-indigo-300'
                              : item.badge === 'Flow'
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
                ) : (
                  <SingleTooltip label={item.label} />
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom Clean Tools: Install App, Settings & Hard Reload */}
        <div className="shrink-0 space-y-2 border-t border-slate-800/80 p-4 pb-16 lg:p-2.5">
          {expanded ? (
            <>
              <button
                onClick={() => {
                  onCloseMobile()
                  onOpenSettings()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-100 transition hover:border-cyan-500/45 hover:text-cyan-200"
              >
                <Settings className="h-4 w-4 text-cyan-400" />
                Settings & Voice
              </button>
              {showInstallAction && (
                <button
                  onClick={() => {
                    onCloseMobile()
                    onOpenInstall()
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 px-3 py-2 text-[11px] font-bold text-emerald-200 hover:brightness-110"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install App
                </button>
              )}
              <button
                onClick={() => void handleHardReload()}
                disabled={isRefreshing}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Updating...' : 'Hard Reload / Get Latest'}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <button
                onClick={onOpenSettings}
                aria-label="Settings & Voice"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-cyan-300 transition hover:border-cyan-400/60 hover:text-white"
              >
                <Settings className="h-4 w-4" />
                <SingleTooltip label="Settings & Voice" />
              </button>
              {showInstallAction && (
                <button
                  onClick={onOpenInstall}
                  aria-label="Install App"
                  className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Download className="h-4 w-4" />
                  <SingleTooltip label="Install App" />
                </button>
              )}
              <button
                onClick={() => void handleHardReload()}
                disabled={isRefreshing}
                aria-label="Hard Reload / Get Latest"
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <SingleTooltip label="Hard Reload / Get Latest" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
