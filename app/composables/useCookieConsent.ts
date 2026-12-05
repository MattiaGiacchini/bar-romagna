// composables/useCookieConsent.ts
// Single source of truth for the visitor's cookie choice.
//
// - 'granted'  → PostHog persists (cookie + localStorage), captures events,
//                records sessions; Google Consent Mode analytics_storage granted.
// - 'denied'   → PostHog stays opted out with in-memory persistence (no cookies);
//                Google Consent Mode stays denied.
// - null       → no choice yet: behaves like 'denied' and the banner is shown.
//
// The choice is stored in localStorage under CONSENT_STORAGE_KEY. The same key
// is read by the inline Consent Mode script in nuxt.config.ts (before GTM loads),
// so keep both in sync if you ever rename it.

import type { PostHog } from 'posthog-js'

export type ConsentStatus = 'granted' | 'denied'

export const CONSENT_STORAGE_KEY = 'br_cookie_consent'

export const readStoredConsent = (): ConsentStatus | null => {
  if (import.meta.server) return null
  try {
    const v = localStorage.getItem(CONSENT_STORAGE_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

type Gtag = (...args: unknown[]) => void

export const useCookieConsent = () => {
  const status = useState<ConsentStatus | null>('cookie-consent', () => null)
  const bannerOpen = useState<boolean>('cookie-banner-open', () => false)
  const { $posthog } = useNuxtApp()

  const posthog = (): PostHog | undefined =>
    typeof $posthog === 'function' ? ($posthog() as PostHog | undefined) : undefined

  const updateGoogleConsent = (value: ConsentStatus) => {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag
    gtag?.('consent', 'update', { analytics_storage: value })
  }

  const applyToPosthog = (value: ConsentStatus) => {
    const ph = posthog()
    if (!ph) return
    if (value === 'granted') {
      ph.set_config({ persistence: 'localStorage+cookie', disable_session_recording: false })
      ph.opt_in_capturing()
      ph.startSessionRecording()
      // The landing pageview happened before consent: record it now.
      ph.capture('$pageview')
    } else {
      ph.stopSessionRecording()
      ph.opt_out_capturing()
      ph.reset() // wipe any distinct_id / cookies stored while consent was granted
      ph.set_config({ persistence: 'memory' })
    }
  }

  const setConsent = (value: ConsentStatus) => {
    try { localStorage.setItem(CONSENT_STORAGE_KEY, value) } catch { /* private mode */ }
    status.value = value
    bannerOpen.value = false
    applyToPosthog(value)
    updateGoogleConsent(value)
  }

  return {
    status,
    bannerOpen,
    accept: () => setConsent('granted'),
    reject: () => setConsent('denied'),
    /** Re-open the banner (footer "Cookie preferences" link). */
    openBanner: () => { bannerOpen.value = true },
  }
}
