import { useCallback, useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export interface PWAState {
  isStandalone: boolean
  isIOS: boolean
  isOnline: boolean
  canPromptInstall: boolean
  installOutcome: 'accepted' | 'dismissed' | null
  notificationPermission: NotificationPermission | 'unsupported'
  hapticsEnabled: boolean
  setHapticsEnabled: (val: boolean) => void
  triggerInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
  requestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>
  sendNotification: (title: string, body: string, tag?: string) => Promise<boolean>
  vibrate: (pattern?: number | number[]) => void
  shareApp: () => Promise<'shared' | 'copied' | 'failed'>
}

export function usePWA(): PWAState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installOutcome, setInstallOutcome] = useState<'accepted' | 'dismissed' | null>(null)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const mq = window.matchMedia?.('(display-mode: standalone)').matches
    const iosStandalone = Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)
    return Boolean(mq || iosStandalone)
  })
  const [isIOS] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false
    return /iphone|ipad|ipod/i.test(navigator.userAgent)
  })
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
    return Notification.permission
  })
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    return localStorage.getItem('cbdc_haptics') !== 'false'
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem('cbdc_haptics', String(hapticsEnabled))
  }, [hapticsEnabled])

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setIsStandalone(true)
      setDeferredPrompt(null)
      setInstallOutcome('accepted')
    }
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const vibrate = useCallback(
    (pattern: number | number[] = 18) => {
      if (!hapticsEnabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return
      try {
        navigator.vibrate(pattern)
      } catch {
        // Ignore unsupported vibration
      }
    },
    [hapticsEnabled],
  )

  const triggerInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable'
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    setInstallOutcome(choice.outcome)
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null)
      setIsStandalone(true)
    }
    return choice.outcome
  }, [deferredPrompt])

  const requestNotificationPermission = useCallback(async (): Promise<NotificationPermission | 'unsupported'> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
    const result = await Notification.requestPermission()
    setNotificationPermission(result)
    return result
  }, [])

  const sendNotification = useCallback(
    async (title: string, body: string, tag = 'cbdc-studio-alert'): Promise<boolean> => {
      if (typeof window === 'undefined' || !('Notification' in window)) return false
      let perm = Notification.permission
      if (perm === 'default') {
        perm = await Notification.requestPermission()
        setNotificationPermission(perm)
      }
      if (perm !== 'granted') return false

      vibrate([80, 40, 80])
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration()
          if (reg) {
            await reg.showNotification(title, {
              body,
              icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
              badge: `${import.meta.env.BASE_URL}icons/icon-192.png`,
              tag,
            })
            return true
          }
        }
        new Notification(title, {
          body,
          icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
          tag,
        })
        return true
      } catch {
        return false
      }
    },
    [vibrate],
  )

  const shareApp = useCallback(async (): Promise<'shared' | 'copied' | 'failed'> => {
    const appUrl = new URL('./', window.location.href).href
    const shareData = {
      title: 'CBDC (e₹) Interactive Architecture Studio',
      text: 'Learn Indian Retail CBDC (e₹), DTSP, RTSP, SIM Binding, RBI issuance & NPCI Architecture interactively!',
      url: appUrl,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        return 'shared'
      }
      await navigator.clipboard.writeText(appUrl)
      return 'copied'
    } catch {
      return 'failed'
    }
  }, [])

  return {
    isStandalone,
    isIOS,
    isOnline,
    canPromptInstall: Boolean(deferredPrompt),
    installOutcome,
    notificationPermission,
    hapticsEnabled,
    setHapticsEnabled,
    triggerInstall,
    requestNotificationPermission,
    sendNotification,
    vibrate,
    shareApp,
  }
}
