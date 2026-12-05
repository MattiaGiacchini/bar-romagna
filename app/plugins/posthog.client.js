import { defineNuxtPlugin } from '#app'
import posthog from 'posthog-js'
import { readStoredConsent } from '@/composables/useCookieConsent'

export default defineNuxtPlugin(nuxtApp => {
    const runtimeConfig = useRuntimeConfig()

    // ── Cookie consent (GDPR / Garante Privacy) ──
    // Until the visitor accepts, PostHog is opted out and keeps everything in
    // memory: no cookies, no localStorage, nothing sent. The banner
    // (CommonCookieBanner) flips this at runtime via useCookieConsent().
    const consent = readStoredConsent()
    const granted = consent === 'granted'
    useState('cookie-consent', () => null).value = consent
    useState('cookie-banner-open', () => false).value = consent === null

    const posthogClient = posthog.init(runtimeConfig.public.posthogPublicKey, {
        api_host: runtimeConfig.public.posthogHost,
        // Locks in modern default behaviours (SPA-aware pageviews via
        // `history_change`, pageleave, rage & dead clicks, etc.).
        defaults: runtimeConfig.public.posthogDefaults,

        // Public site with no login: create a person profile for every
        // visitor so anonymous journeys are analysable end-to-end.
        person_profiles: 'always',

        persistence: granted ? 'localStorage+cookie' : 'memory',
        opt_out_capturing_by_default: !granted,

        // ── Autocapture (clicks, inputs, form submits, rage & dead clicks) ──
        autocapture: true,
        rageclick: true,
        capture_dead_clicks: true,

        // ── Navigation ──
        // `history_change` = capture a $pageview on every SPA route change.
        capture_pageview: 'history_change',
        capture_pageleave: true,

        // ── Heatmaps ── (force on client-side, don't rely only on project settings)
        capture_heatmaps: true,

        // ── Performance: network timing + Web Vitals (LCP, FID, CLS, ...) ──
        capture_performance: true,

        // ── Error tracking: capture uncaught exceptions automatically ──
        capture_exceptions: true,

        // ── Session replay ──
        disable_session_recording: !granted,
        enable_recording_console_log: true,
        session_recording: {
            // Privacy: mask what users type. There are no meaningful forms on
            // the site, so this costs nothing and keeps recordings safe.
            maskAllInputs: true,
        },

        loaded: (ph) => {
            // App-wide super properties attached to every captured event.
            ph.register({
                app: 'barromagna-web',
            })
            if (import.meta.dev) ph.debug()
        }
    })

    return {
        provide: {
            posthog: () => posthogClient
        }
    }
})
