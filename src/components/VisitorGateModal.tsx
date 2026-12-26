import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Loader2, MapPin, ShieldCheck, User } from 'lucide-react'
import {
  detectBrowserLocation,
  markVisitorSkipped,
  saveVisitorProfile,
  sendVisitorEmailNotification,
  type VisitorProfile,
} from '../utils/visitorNotify'

interface VisitorGateModalProps {
  open: boolean
  initialProfile: VisitorProfile
  onComplete: (profile: VisitorProfile) => void
  onSkip: () => void
}

const ROLES = ['Learner', 'Developer', 'Solution Architect', 'Bank Operations', 'Product Manager', 'Recruiter', 'Student']

export function VisitorGateModal({ open, initialProfile, onComplete, onSkip }: VisitorGateModalProps) {
  const [name, setName] = useState(initialProfile.name)
  const [role, setRole] = useState(initialProfile.role || 'Learner')
  const [email, setEmail] = useState(initialProfile.email || '')
  const [location, setLocation] = useState(initialProfile.location || '')
  const [locLoading, setLocLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const tapCountRef = useRef(0)
  const tapTimerRef = useRef<number | null>(null)

  if (!open) return null

  const handleHiddenLogoTap = () => {
    tapCountRef.current += 1
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current)
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0
      markVisitorSkipped()
      onSkip()
      return
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0
    }, 1200)
  }

  const handleDetectLocation = async () => {
    setLocLoading(true)
    const loc = await detectBrowserLocation()
    setLocation(loc)
    setLocLoading(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter your name to continue.')
      return
    }
    setError('')
    setSubmitting(true)
    const saved = saveVisitorProfile({ name, role, email, location })
    await sendVisitorEmailNotification(saved, 'Portfolio Access')
    setSubmitting(false)
    onComplete(saved)
  }

  return (
    <div className="fixed inset-0 z-[100] flex h-[100dvh] w-full items-center justify-center bg-[#040812]/90 p-4 backdrop-blur-xl">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md space-y-4 overflow-y-auto max-h-[95dvh] rounded-3xl border border-cyan-500/35 bg-gradient-to-b from-[#0b162d] to-[#070e1d] p-6 shadow-2xl shadow-cyan-500/10"
      >
        <div className="flex items-center gap-3">
          <div
            onClick={handleHiddenLogoTap}
            className="flex h-12 w-12 shrink-0 select-none items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 shadow-lg shadow-cyan-500/25"
          >
            <span className="text-xl font-extrabold text-white">e₹</span>
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-white">Welcome to CBDC Studio</h2>
            <p className="text-xs text-slate-400">Saved on your device — you won’t be asked again</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              <User className="h-3.5 w-3.5 text-cyan-400" />
              Your Name <span className="text-rose-400">*</span>
            </label>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError('')
              }}
              placeholder="Enter your full name"
              autoFocus
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Email <span className="text-[10px] font-normal text-slate-500">(optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                Location <span className="text-[10px] font-normal text-slate-500">(optional)</span>
              </label>
              <button
                type="button"
                onClick={() => void handleDetectLocation()}
                disabled={locLoading}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
              >
                {locLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MapPin className="h-3 w-3" />}
                {locLoading ? 'Detecting...' : 'Share Location'}
              </button>
            </div>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country (or click Share Location)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              Enter CBDC Studio
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-[10px] leading-relaxed text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            Your name & preferences are cached locally on this device so you see your details automatically on return visits. Submitting notifies the portfolio owner with the details you choose to share.
          </span>
        </div>

        {location && !locLoading && (
          <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            Location added
          </div>
        )}
      </form>
    </div>
  )
}
