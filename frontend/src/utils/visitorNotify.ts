export interface VisitorProfile {
  name: string
  role: string
  email?: string
  location?: string
  savedAt?: string
}

export const VISITOR_PROFILE_KEY = 'cbdc_user_profile'
const VISITOR_SKIP_KEY = 'cbdc_dev_skip'
const NOTIFIED_SESSION_KEY = 'cbdc_visitor_notified'

export function isVisitorSkipped(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(VISITOR_SKIP_KEY) === 'true'
}

export function markVisitorSkipped(): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(VISITOR_SKIP_KEY, 'true')
  }
}

export function loadVisitorProfile(): VisitorProfile {
  if (typeof window === 'undefined') return { name: '', role: 'Learner' }
  try {
    const raw = localStorage.getItem(VISITOR_PROFILE_KEY)
    if (!raw) return { name: '', role: 'Learner' }
    const parsed = JSON.parse(raw) as Partial<VisitorProfile>
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      role: typeof parsed.role === 'string' ? parsed.role : 'Learner',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      location: typeof parsed.location === 'string' ? parsed.location : '',
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : undefined,
    }
  } catch {
    return { name: '', role: 'Learner' }
  }
}

export function saveVisitorProfile(profile: VisitorProfile): VisitorProfile {
  const clean: VisitorProfile = {
    name: profile.name.trim(),
    role: profile.role || 'Learner',
    email: profile.email?.trim() || '',
    location: profile.location?.trim() || '',
    savedAt: new Date().toISOString(),
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem(VISITOR_PROFILE_KEY, JSON.stringify(clean))
  }
  return clean
}

export function isEmailNotifyConfigured(): boolean {
  const web3Key = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim()
  const formspree = (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined)?.trim()
  return Boolean(web3Key || formspree)
}

export async function detectBrowserLocation(): Promise<string> {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown timezone'
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return `Timezone: ${tz}`
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        const coordText = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
            { headers: { Accept: 'application/json' } },
          )
          if (res.ok) {
            const data = (await res.json()) as {
              address?: { city?: string; town?: string; village?: string; state?: string; country?: string }
            }
            const a = data.address || {}
            const city = a.city || a.town || a.village || ''
            const parts = [city, a.state, a.country].filter(Boolean)
            if (parts.length > 0) {
              resolve(`${parts.join(', ')} (${coordText})`)
              return
            }
          }
        } catch {
          // Fall back to coordinates + timezone
        }
        resolve(`${coordText} · ${tz}`)
      },
      () => resolve(`Timezone: ${tz} (Location permission declined)`),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  })
}

export async function sendVisitorEmailNotification(
  profile: VisitorProfile,
  eventLabel = 'Portfolio Access',
): Promise<'sent' | 'skipped' | 'failed'> {
  const web3Key = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim()
  const formspree = (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined)?.trim()
  if (!web3Key && !formspree) return 'skipped'

  // Prevent duplicate emails inside the same browser tab session
  if (eventLabel === 'Portfolio Access' && typeof sessionStorage !== 'undefined') {
    if (sessionStorage.getItem(NOTIFIED_SESSION_KEY) === 'true') return 'skipped'
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'
  const payload = {
    subject: `CBDC Studio Visitor: ${profile.name || 'Guest'} (${profile.role})`,
    from_name: 'CBDC (e₹) Studio',
    event: eventLabel,
    visitor_name: profile.name || 'Not provided',
    visitor_role: profile.role || 'Learner',
    visitor_email: profile.email || 'Not provided',
    location: profile.location || `Timezone: ${tz}`,
    timezone: tz,
    page_url: typeof window !== 'undefined' ? window.location.href : '',
    device:
      typeof window !== 'undefined'
        ? `${window.innerWidth}×${window.innerHeight} · ${navigator.platform || 'Browser'}`
        : 'Unknown',
    visited_at: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
  }

  try {
    const res = web3Key
      ? await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: web3Key, ...payload }),
        })
      : await fetch(formspree!, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        })

    if (!res.ok) return 'failed'
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(NOTIFIED_SESSION_KEY, 'true')
    }
    return 'sent'
  } catch {
    return 'failed'
  }
}
