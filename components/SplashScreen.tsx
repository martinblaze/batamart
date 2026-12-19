'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image()
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = src
  })
}

function unblockPage() {
  document.documentElement.classList.remove('splash-pending')
}

function isAppModeNow(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    window.location.search.indexOf('app=true') !== -1
  )
}

// Exported helper
// Called synchronously by MarketplacePage on first render to decide whether
// to show a blank white screen while splash is active.
export function isSplashPending(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const isAndroid = window.location.search.indexOf('android=true') !== -1

    if (isAndroid) return false

    // Splash is app/PWA mode only.
    if (isAppModeNow() && !sessionStorage.getItem('batamart_splash_app')) return true

    return false
  } catch {
    return false
  }
}

export default function SplashScreen() {
  // Must start false, matching the server.
  //
  // This used to be `useState(() => isSplashPending())`. That initializer runs
  // during the first client render, which is the render React compares against
  // the server HTML — and it reads `window.matchMedia`, so on the server it
  // returned false and in an installed PWA it returned true. The client then
  // rendered a <div> the server never sent, React threw "Hydration failed…"
  // and discarded the whole tree, re-rendering the entire app on the client.
  // It only ever reproduced in standalone display mode, which is why a browser
  // tab looked fine.
  //
  // Nothing is lost by deferring: the effect below calls setVisible(true) once
  // the logo has preloaded, and the page is already hidden by the
  // `splash-pending` class the inline script in the layout sets synchronously.
  const [visible, setVisible] = useState<boolean>(false)
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle')

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    let outTimer: ReturnType<typeof setTimeout> | null = null
    let doneTimer: ReturnType<typeof setTimeout> | null = null
    let cancelled = false

    const isAndroid = searchParams.get('android') === 'true'
    const isAppMode = isAppModeNow()

    // Android has its own native splash - unblock page immediately
    if (isAndroid) {
      setVisible(false)
      unblockPage()
      return
    }

    const shouldShowAppSplash =
      isAppMode && !sessionStorage.getItem('batamart_splash_app')

    // No splash needed - unblock immediately and signal done
    if (!shouldShowAppSplash) {
      setVisible(false)
      unblockPage()
      window.dispatchEvent(new CustomEvent('batamart:splash-done'))
      return
    }

    // Mark session so splash doesn't repeat
    sessionStorage.setItem('batamart_splash_app', '1')
    setPhase('idle')

    Promise.all([
      preloadImage('/BATAMART - logo.png'),
      preloadImage('/images/Partners/SUG-partnership.png'),
    ]).then(() => {
      if (cancelled) return

      setVisible(true)

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) setPhase('in')
        })
      })

      outTimer = setTimeout(() => {
        if (!cancelled) setPhase('out')
      }, 3200)

      doneTimer = setTimeout(() => {
        if (cancelled) return

        setVisible(false)
        unblockPage()
        window.dispatchEvent(new CustomEvent('batamart:splash-done'))
        if (isAppMode && pathname === '/') {
          router.replace('/marketplace?app=true')
        }
      }, 3700)
    })

    return () => {
      cancelled = true
      if (outTimer) clearTimeout(outTimer)
      if (doneTimer) clearTimeout(doneTimer)
    }
  }, [pathname, searchParams, router])

  if (!visible) return null

  const ease = 'cubic-bezier(0.45,0,0.55,1)'

  const logoStyle: React.CSSProperties = {
    opacity: phase === 'in' ? 1 : 0,
    transform:
      phase === 'idle' ? 'scale(0.8)'
        : phase === 'out' ? 'translateY(-8px) scale(1)'
          : 'scale(1)',
    transition:
      phase === 'in'
        ? `opacity 600ms ${ease} 100ms, transform 600ms ${ease} 100ms`
        : phase === 'out'
          ? 'opacity 400ms ease, transform 400ms ease'
          : 'none',
  }

  const taglineStyle: React.CSSProperties = {
    opacity: phase === 'in' ? 1 : 0,
    transform:
      phase === 'in' ? 'translateY(0)'
        : phase === 'out' ? 'translateY(-12px)'
          : 'translateY(16px)',
    transition:
      phase === 'in'
        ? `opacity 600ms ${ease} 350ms, transform 600ms ${ease} 350ms`
        : phase === 'out'
          ? 'opacity 350ms ease, transform 350ms ease'
          : 'none',
  }

  const subtitleStyle: React.CSSProperties = {
    opacity: phase === 'in' ? 1 : 0,
    transform:
      phase === 'in' ? 'translateY(0)'
        : phase === 'out' ? 'translateY(-12px)'
          : 'translateY(12px)',
    transition:
      phase === 'in'
        ? `opacity 600ms ${ease} 550ms, transform 600ms ${ease} 550ms`
        : phase === 'out'
          ? 'opacity 300ms ease, transform 300ms ease'
          : 'none',
  }

  const partnerStyle: React.CSSProperties = {
    opacity: phase === 'in' ? 1 : 0,
    transform:
      phase === 'in' ? 'translateY(0)'
        : phase === 'out' ? 'translateY(8px)'
          : 'translateY(20px)',
    transition:
      phase === 'in'
        ? `opacity 700ms ${ease} 800ms, transform 700ms ${ease} 800ms`
        : phase === 'out'
          ? 'opacity 300ms ease, transform 300ms ease'
          : 'none',
  }

  const barStyle: React.CSSProperties = {
    opacity: phase === 'in' ? 1 : 0,
    transition:
      phase === 'in'
        ? `opacity 500ms ${ease} 1000ms`
        : 'opacity 300ms ease',
  }

  return (
    <div
      id="__splash_screen"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-card"
      style={{ padding: '0 32px 48px' }}
    >
      <div style={{ flex: 1 }} />

      {/* Logo */}
      <img
        src="/BATAMART - logo.png"
        alt="BataMart"
        style={{
          width: '280px',
          height: '120px',
          objectFit: 'contain',
          ...logoStyle,
        }}
      />

      {/* Tagline */}
      <p
        style={{
          marginTop: '16px',
          fontSize: '22px',
          fontWeight: 700,
          color: 'var(--foreground, #111)',
          letterSpacing: '-0.3px',
          textAlign: 'center',
          ...taglineStyle,
        }}
      >
        Everything you need, <span style={{ fontStyle: 'italic' }}>delivered</span>.
      </p>

      {/* Subtitle */}
      <p
        style={{
          marginTop: '8px',
          fontSize: '14px',
          fontWeight: 400,
          color: 'var(--muted-foreground, #888)',
          textAlign: 'center',
          ...subtitleStyle,
        }}
      >
        The campus marketplace, in your pocket.
      </p>

      <div style={{ flex: 2 }} />

      {/* SUG Partnership badge */}
      <div style={{ textAlign: 'center', ...partnerStyle }}>
        <img
          src="/images/Partners/SUG-partnership.png"
          alt="SUG × BataMart"
          style={{ height: '40px', objectFit: 'contain', margin: '0 auto' }}
        />
        <p
          style={{
            marginTop: '6px',
            fontSize: '9px',
            fontWeight: 600,
            color: 'var(--muted-foreground, #888)',
            letterSpacing: '1.6px',
            textTransform: 'uppercase',
          }}
        >
          Official Partner of UNIZIK SUG
        </p>
      </div>

      {/* Loading bar */}
      <div
        style={{
          marginTop: '32px',
          width: '100%',
          maxWidth: '200px',
          height: '2px',
          borderRadius: '1px',
          background: 'var(--border, #e5e5e5)',
          overflow: 'hidden',
          ...barStyle,
        }}
      >
        <div
          style={{
            width: '40%',
            height: '100%',
            background: 'var(--foreground, #111)',
            borderRadius: '1px',
            animation: phase === 'in' ? 'splashBar 1.4s ease-in-out infinite' : 'none',
          }}
        />
      </div>

      <style>{`
        @keyframes splashBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
      `}</style>
    </div>
  )
}

