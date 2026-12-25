import { GitBranch, LayoutDashboard, Network, Smartphone, Sparkles } from 'lucide-react'
import type { ViewId } from '../types/cbdc'

interface MobileBottomNavProps {
  activeView: ViewId
  onSelectView: (view: ViewId) => void
  onVibrate: () => void
}

const TABS: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Home', icon: LayoutDashboard },
  { id: 'story', label: 'SIM / Pitch', icon: Smartphone },
  { id: 'architecture', label: 'Node Map', icon: Network },
  { id: 'flows', label: 'Flows', icon: GitBranch },
  { id: 'gemini', label: 'Gemini AI', icon: Sparkles },
]

export function MobileBottomNav({ activeView, onSelectView, onVibrate }: MobileBottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/90 bg-[#070e1d]/95 px-2 pt-1.5 pb-safe backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeView === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => {
                onVibrate()
                onSelectView(tab.id)
              }}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 transition-all active:scale-95 ${
                active ? 'text-cyan-300' : 'text-slate-400'
              }`}
            >
              {active && (
                <span className="absolute -top-1.5 h-1 w-8 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" />
              )}
              <div
                className={`flex h-8 w-12 items-center justify-center rounded-xl transition ${
                  active ? 'bg-cyan-500/20' : ''
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-bold tracking-tight">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
