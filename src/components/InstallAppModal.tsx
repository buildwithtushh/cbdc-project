import { Bell, CheckCircle2, Download, Share, Smartphone, WifiOff, X, Zap } from 'lucide-react'
import { useState } from 'react'
import type { PWAState } from '../hooks/usePWA'

interface InstallAppModalProps {
  open: boolean
  pwa: PWAState
  onClose: () => void
}

export function InstallAppModal({ open, pwa, onClose }: InstallAppModalProps) {
  const [statusMsg, setStatusMsg] = useState('')

  if (!open || pwa.isStandalone) return null

  const handleInstall = async () => {
    pwa.vibrate(25)
    const result = await pwa.triggerInstall()
    if (result === 'accepted') {
      setStatusMsg('Installing CBDC Studio to your home screen!')
      setTimeout(onClose, 1200)
    } else if (result === 'unavailable') {
      setStatusMsg(
        pwa.isIOS
          ? 'Follow the 2 quick Safari steps below to add this app to your Home Screen.'
          : 'Open your browser menu (⋮) → click "Install app" or "Add to Home screen".',
      )
    } else {
      setStatusMsg('You can install anytime from the menu inside the sidebar.')
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0b162e] via-[#070e1d] to-[#050a14] p-6 pt-safe pb-safe sm:items-center sm:justify-center">
      <button
        onClick={onClose}
        className="fixed right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white"
        aria-label="Close install prompt"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center sm:flex-initial">
        {/* App Icon & Title */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 text-3xl font-extrabold text-white shadow-2xl shadow-cyan-500/30 ring-2 ring-white/15">
            e₹
          </div>
          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <Smartphone className="h-3.5 w-3.5" />
            Official Web App (PWA)
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white">Install CBDC Studio</h2>
          <p className="mt-1.5 max-w-xs text-sm text-slate-400">
            Full-screen mobile app experience with offline diagrams, audio narration & push alerts.
          </p>
        </div>

        {/* App Benefits */}
        <div className="mt-7 grid grid-cols-2 gap-2.5 text-xs">
          {[
            { icon: Zap, label: 'Instant App Launch', color: 'text-amber-300' },
            { icon: WifiOff, label: 'Works Offline', color: 'text-emerald-300' },
            { icon: Bell, label: 'Push Study Alerts', color: 'text-cyan-300' },
            { icon: CheckCircle2, label: 'No Store Needed', color: 'text-indigo-300' },
          ].map((b) => {
            const Icon = b.icon
            return (
              <div key={b.label} className="flex items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/75 px-3.5 py-3">
                <Icon className={`h-4 w-4 shrink-0 ${b.color}`} />
                <span className="text-xs font-semibold text-slate-200">{b.label}</span>
              </div>
            )
          })}
        </div>

        {/* iOS Safari instruction */}
        {pwa.isIOS && (
          <div className="mt-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
            <div className="font-bold text-amber-300">How to Install on iPhone / iPad (Safari):</div>
            <ol className="mt-1.5 space-y-1 pl-4 text-xs list-decimal">
              <li>
                Tap the <Share className="mx-0.5 inline h-3.5 w-3.5 text-cyan-300" /> <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.
              </li>
            </ol>
          </div>
        )}

        {statusMsg && (
          <div className="mt-5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2.5 text-center text-xs font-medium text-cyan-200">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Bottom Sticky Actions */}
      <div className="mx-auto mt-6 flex w-full max-w-md flex-col gap-2.5 pb-16">
        <button
          onClick={() => void handleInstall()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 py-4 text-sm font-extrabold text-white shadow-xl shadow-cyan-500/25 transition active:scale-[0.98] hover:brightness-110"
        >
          <Download className="h-4 w-4" />
          {pwa.canPromptInstall ? 'Download & Install App Now' : 'Install to Home Screen'}
        </button>
        <button
          onClick={onClose}
          className="w-full rounded-xl py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200"
        >
          Continue in browser
        </button>
      </div>
    </div>
  )
}
