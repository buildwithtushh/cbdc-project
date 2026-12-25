import { useState } from 'react'
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Download,
  Share2,
  Smartphone,
  Vibrate,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import type { PWAState } from '../hooks/usePWA'
import type { ViewId } from '../types/cbdc'

export interface AppAlert {
  id: string
  title: string
  body: string
  time: string
  targetView: ViewId
  read: boolean
}

interface NotificationsDrawerProps {
  open: boolean
  onClose: () => void
  pwa: PWAState
  alerts: AppAlert[]
  onMarkAllRead: () => void
  onSelectAlert: (view: ViewId, id: string) => void
  onOpenInstall: () => void
}

export function NotificationsDrawer({
  open,
  onClose,
  pwa,
  alerts,
  onMarkAllRead,
  onSelectAlert,
  onOpenInstall,
}: NotificationsDrawerProps) {
  const [feedback, setFeedback] = useState('')

  if (!open) return null

  const handleEnablePush = async () => {
    pwa.vibrate(25)
    const perm = await pwa.requestNotificationPermission()
    if (perm === 'granted') {
      await pwa.sendNotification(
        'CBDC Studio Alerts Enabled!',
        'You will now receive study reminders, SIM binding drills & compliance alerts.',
      )
      setFeedback('Notifications enabled! Test alert sent.')
    } else if (perm === 'denied') {
      setFeedback('Blocked in browser settings. Enable notifications in site permissions.')
    } else {
      setFeedback('Notifications are not supported in this browser.')
    }
  }

  const handleTestAlert = async () => {
    const ok = await pwa.sendNotification(
      'CBDC Quick Drill: RTSP vs DTSP',
      'RTSP talks to NPCI PSO on Ports 443/7443; Kafka pushes FeedToken Stream to RTSP.',
    )
    setFeedback(ok ? 'Live notification pushed!' : 'Please allow notification permission first.')
  }

  const handleScheduleReminder = () => {
    pwa.vibrate(20)
    setFeedback('Reminder scheduled! You will receive a notification in 5 seconds.')
    window.setTimeout(() => {
      void pwa.sendNotification(
        '5-Second CBDC Reminder',
        'Review SIM Binding (Step 3: Silent Outbound SMS to VMN) before your interview!',
      )
    }, 5000)
  }

  const handleShare = async () => {
    pwa.vibrate(20)
    const res = await pwa.shareApp()
    if (res === 'copied') setFeedback('App link copied to clipboard!')
    else if (res === 'shared') setFeedback('Shared successfully!')
  }

  return (
    <div className="fixed inset-0 z-[85] flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-[100dvh] w-full flex-col bg-[#081020] shadow-2xl pt-safe pb-safe sm:max-w-md sm:border-l sm:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-extrabold text-white">App & Notifications</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* Device & App Quick Controls */}
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-300">
                {pwa.isOnline ? (
                  <Wifi className="h-4 w-4 text-emerald-400" />
                ) : (
                  <WifiOff className="h-4 w-4 text-rose-400" />
                )}
                Network Status
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  pwa.isOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {pwa.isOnline ? 'Online · Cached' : 'Offline Mode'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-300">
                <Vibrate className="h-4 w-4 text-amber-400" />
                Haptic Vibration
              </span>
              <button
                onClick={() => {
                  const next = !pwa.hapticsEnabled
                  pwa.setHapticsEnabled(next)
                  if (next) navigator.vibrate?.(25)
                }}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  pwa.hapticsEnabled ? 'bg-cyan-500/25 text-cyan-200' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {pwa.hapticsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              {!pwa.isStandalone && (
                <button
                  onClick={() => {
                    onClose()
                    onOpenInstall()
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 py-2 text-[11px] font-bold text-cyan-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install App
                </button>
              )}
              <button
                onClick={() => void handleShare()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 py-2 text-[11px] font-semibold text-slate-200"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share App
              </button>
            </div>
          </div>

          {/* Native Push Notification Controls */}
          <div className="space-y-2.5 rounded-2xl border border-indigo-500/35 bg-indigo-500/10 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <BellRing className="h-4 w-4 text-indigo-300" />
                Push Notifications
              </div>
              <span className="rounded bg-black/35 px-2 py-0.5 text-[10px] font-semibold text-indigo-200 uppercase">
                {pwa.notificationPermission}
              </span>
            </div>

            <div className="grid gap-2">
              {pwa.notificationPermission !== 'granted' ? (
                <button
                  onClick={() => void handleEnablePush()}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-2 text-xs font-bold text-white"
                >
                  Enable Device Notifications
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => void handleTestAlert()}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 py-2 text-[11px] font-bold text-emerald-200"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Test Alert
                  </button>
                  <button
                    onClick={handleScheduleReminder}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-500/20 border border-amber-500/40 py-2 text-[11px] font-bold text-amber-200"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    5s Reminder
                  </button>
                </div>
              )}
            </div>

            {feedback && (
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          {/* Alerts Feed */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Learning Alerts ({alerts.length})
              </span>
              <button onClick={onMarkAllRead} className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300">
                Mark all read
              </button>
            </div>
            <div className="space-y-2">
              {alerts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    pwa.vibrate(15)
                    onSelectAlert(a.targetView, a.id)
                    onClose()
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    a.read
                      ? 'border-slate-800 bg-slate-900/50 text-slate-400'
                      : 'border-cyan-500/40 bg-cyan-500/10 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{a.title}</span>
                    {!a.read && <span className="h-2 w-2 rounded-full bg-cyan-400" />}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed opacity-90">{a.body}</p>
                  <div className="mt-1.5 text-[10px] text-slate-500">{a.time} · Tap to open</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
