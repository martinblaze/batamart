import React, { useEffect, useMemo, useState } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  continueRender,
  delayRender,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { measureText } from '@remotion/layout-utils'
import { loadFont } from '@remotion/google-fonts/DMSans'
// @ts-ignore - plain JS data module shared with the sound generator
import { SEG, D1, D2, D3, D4 } from './timeline.js'

/* ──────────────────────────────────────────────────────────────────────────
   BataMart "how to get started" tutorial.
   Same motion language as the reference promo: expo ease-outs, push-in camera,
   pop-in cards, blur-in text, rolling words, modal -> toast morph, hard cuts that
   flip white <-> blue. Every screen is a REAL capture of www.batamart.com.
   1024x576 @ 30 fps (render with --scale 1.875 for 1920x1080).
   ────────────────────────────────────────────────────────────────────────── */

const { fontFamily, waitUntilDone } = loadFont('normal', { weights: ['400', '500', '600', '700', '800'], subsets: ['latin'] })

const W = 1024
const H = 576
const BLUE = '#1E90FF'
const BLUE_PRESSED = '#1273D6'
const PAPER = '#F7F7F7'
const WHITE = '#FDFDFD'

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const eo = Easing.bezier(0.16, 1, 0.3, 1) // expo-style ease-out (entrances)
const eio = Easing.bezier(0.65, 0, 0.35, 1) // rolls / morphs / camera
const kf = (f: number, xs: number[], ys: number[], easing?: (t: number) => number) =>
  interpolate(f, xs, ys, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing })
const prog = (f: number, a: number, b: number, e: (t: number) => number = eo) => e(clamp01((f - a) / (b - a)))

const img = (n: string) => staticFile(`img/${n}.jpg`)
const shot = (n: string) => staticFile(`shots/${n}.jpg`)
const BAG_AR = 204 / 209
const WM_AR = 550 / 102

/* ───────────── shared bits ───────────── */

const Cursor: React.FC<{ x: number; y: number; dark?: boolean; scale?: number; opacity?: number }> = ({ x, y, dark, scale = 1, opacity = 1 }) => (
  <svg
    width={38}
    height={38}
    viewBox="0 0 24 28"
    style={{ position: 'absolute', left: x, top: y, opacity, transform: `scale(${scale})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.35))' }}
  >
    <path d="M2 2 L2 22 L7.2 17.2 L10.8 25.2 L14 23.8 L10.4 15.9 L17.6 15.6 Z" fill={dark ? '#141414' : '#FFFFFF'} stroke={dark ? '#FFFFFF' : '#141414'} strokeWidth={1.2} strokeLinejoin="round" />
  </svg>
)

const Spinner: React.FC<{ f: number; size?: number }> = ({ f, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${(f * 30) % 360}deg)` }}>
    <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="42 60" />
  </svg>
)

/** Per-character blur-in, left to right (the reference's text reveal). */
const RevealText: React.FC<{ text: string; f: number; start: number; per?: number; dur?: number; style?: React.CSSProperties }> = ({ text, f, start, per = 0.9, dur = 7, style }) => (
  <span style={{ whiteSpace: 'pre', ...style }}>
    {text.split('').map((c, i) => {
      const p = prog(f, start + i * per, start + i * per + dur)
      return (
        <span key={i} style={{ opacity: p, filter: `blur(${(1 - p) * 5}px)`, display: 'inline-block' }}>
          {c}
        </span>
      )
    })}
  </span>
)

/** Rounded window onto a phone screenshot (used for the ring cards). */
const ScreenCrop: React.FC<{ src: string; y0: number; size: number }> = ({ src, y0, size }) => (
  <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden', borderRadius: 16, background: '#eee' }}>
    <Img src={shot(src)} style={{ position: 'absolute', left: 0, top: (-y0 * size) / 390, width: size, height: (size * 844) / 390 }} />
  </div>
)

/* ───────────── Scene 1 : logo zoom-out, lockup, masonry of REAL products (0–151) ───────────── */

const COLS: [string, number][][] = [
  [['r000', 240], ['r012', 170], ['r022', 300], ['r008', 230], ['r037', 300]],
  [['r011', 170], ['r015', 300], ['r026', 220], ['r006', 310], ['r029', 250]],
  [['r002', 300], ['r021', 220], ['r025', 260], ['r034', 200], ['r009', 300]],
  [['r024', 220], ['r027', 280], ['r003', 200], ['r035', 330], ['r023', 240]],
]
const CARD_W = 206
const GAP = 16
const GRID_X = 102

const mTop = (f: number) =>
  f < 108 ? kf(f, [76, 78, 84, 90, 96, 102, 108], [330, 300, 184, 138, 118, 108, 88]) : 88 + (-760 - 88) * prog(f, 108, 152, Easing.bezier(0.4, 0, 0.1, 1))
const lockupY = (f: number) => (f <= 108 ? kf(f, [72, 78, 84, 90, 96, 102, 108], [288, 250, 132, 88, 70, 64, 42]) : 42 + (mTop(f) - 88))

const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const bagH = kf(f, [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 34, 54], [1200, 380, 250, 176, 132, 104, 84, 68, 56, 42, 50, 46])
  const rot = kf(f, [0, 1, 2, 3, 4], [-40, -25, -10, -2, 0])
  const bagW = bagH * BAG_AR
  const wmH = 30
  const wmW = wmH * WM_AR
  const r = prog(f, 54, 68, Easing.out(Easing.cubic))
  const gap = 10 * r
  const total = bagW + gap + wmW * r
  const left = (W - total) / 2
  const cy = lockupY(f)
  const mt = mTop(f)
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {COLS.map((col, c) => {
        let y = 0
        return col.map(([id, h], r2) => {
          const top = y
          y += h + GAP
          const start = 76 + (3 - c) * 3 + r2 * 9
          const p = prog(f, start, start + 8)
          if (p <= 0) return null
          return (
            <div key={`${c}-${r2}`} style={{ position: 'absolute', left: GRID_X + c * (CARD_W + GAP), top: mt + top + (1 - p) * 36, width: CARD_W, height: h, borderRadius: 14, overflow: 'hidden', opacity: p, background: '#ddd' }}>
              <Img src={img(id)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )
        })
      })}
      {cy > -80 && (
        <>
          <Img src={staticFile('img/bag.png')} style={{ position: 'absolute', left, top: cy - bagH / 2, width: bagW, height: bagH, transform: `rotate(${rot}deg)` }} />
          {r > 0 && (
            <Img
              src={staticFile('img/wordmark.png')}
              style={{
                position: 'absolute', left: left + bagW + gap, top: cy - wmH / 2, width: wmW, height: wmH,
                WebkitMaskImage: `linear-gradient(90deg, #000 ${Math.max(0, r * 112 - 14)}%, transparent ${r * 112}%)`,
                maskImage: `linear-gradient(90deg, #000 ${Math.max(0, r * 112 - 14)}%, transparent ${r * 112}%)`,
              }}
            />
          )}
        </>
      )}
    </AbsoluteFill>
  )
}

/* ───────────── Scenes 2-4 : rolling words, zoom, ring of REAL screens, click (152–367) ───────────── */

const FS = 34
const WORDS = ['Easy', 'Safe', 'Fast', 'Smooth', '4 Simple Steps']
const LEFT = 'Campus shopping is'
const ISTXT = 'Away'
// the six cards: real screens, cropped to a square window (y0 = top of the window in CSS px)
const RING: { src: string; y0: number; offset: number; order: number }[] = [
  { src: 's0_campus', y0: 120, offset: 0, order: 3 }, // hero -> becomes the step-1 phone (match cut)
  { src: 'm_home1', y0: 90, offset: 60, order: 4 },
  { src: 'c_top', y0: 110, offset: 120, order: 5 },
  { src: 'b_cart', y0: 120, offset: 180, order: 2 },
  { src: 's2_d3', y0: 70, offset: 240, order: 1 },
  { src: 'm_prod0', y0: 110, offset: 300, order: 0 },
]
const CX = 530
const CY = 288
const CARD = 134
const heroAngle = (f: number) => kf(f, [288, 294, 300, 306, 312, 318, 324, 330, 336, 342], [-58, -53, -46, -37, -27, -17, -9, -2, 2, 2])
const ringR = (f: number) => kf(f, [288, 318, 330], [182, 205, 216])
const hatWorld = (f: number) => {
  const a = (heroAngle(f) * Math.PI) / 180
  return { x: CX + ringR(f) * Math.cos(a), y: CY + ringR(f) * Math.sin(a) }
}

type Meas = { words: number[]; left: number; letters: number[]; is: number }

const BlueScene: React.FC<{ f: number; m: Meas }> = ({ f, m }) => {
  const boxWs = m.words.map((w) => w + 18)
  const idx = kf(f, [180, 190, 198, 206, 212, 220, 228, 240], [0, 1, 1, 2, 2, 3, 3, 4], eio)
  const boxW = interpolate(idx, [0, 1, 2, 3, 4], boxWs)
  const leftOpacity = kf(f, [228, 238], [1, 0])
  const leftW = (m.left + 10) * kf(f, [232, 244], [1, 0])
  const boxOpacity = kf(f, [262, 276], [1, 0])
  const ls = ISTXT.split('')
  const lp = ls.map((_, i) => prog(f, 240 + i * 1.5, 240 + i * 1.5 + 7))
  const isW = ls.reduce((a, _, i) => a + (m.letters[i] + (1 - lp[i]) * 8) * lp[i], 0)
  const rowFull = boxWs[4] + 10 + m.is
  const isCentre = (W - rowFull) / 2 + boxWs[4] + 10 + m.is / 2
  const sFn = f < 282 ? prog(f, 252, 260) : 0
  const scale = f < 282 ? 1 + 1.7 * sFn : 2.7 - 1.38 * prog(f, 282, 289, eio)
  const txFinal = f < 282 ? (552 - isCentre) * sFn : 552 - isCentre + (530 - 552) * prog(f, 282, 289, eio)

  const hw = hatWorld(Math.min(f, 342))
  const camS = kf(f, [326, 336, 348, 366], [1, 1.15, 2.4, 2.5])
  const dest1 = { x: 638, y: 292 }
  const dest2 = { x: 514, y: 290 }
  const p1 = prog(f, 326, 348, eio)
  const p2 = prog(f, 348, 362, eo)
  let tgx = hw.x + (dest1.x - hw.x) * p1
  let tgy = hw.y + (dest1.y - hw.y) * p1
  tgx += (dest2.x - dest1.x) * p2
  tgy += (dest2.y - dest1.y) * p2
  const camTx = tgx - hw.x * camS
  const camTy = tgy - hw.y * camS
  const camActive = f >= 326
  const heroHover = prog(f, 328, 336)

  // "Sign up" pill centre in card space; the cursor lives in the same space so it lands exactly on it
  const hp = hatWorld(Math.min(f, 342))
  const pillX = hp.x - CARD / 2 + (CARD - 4 - 7 - 32)
  const pillY = hp.y - CARD / 2 + Math.sin(f * 0.11) * 5 + (4 + 7 + 11)
  const reach = prog(f, 316, 338, eio)
  const cursorX = pillX + 14 + (1 - reach) * 190
  const cursorY = pillY + 4 + (1 - reach) * 150
  const clicking = f >= 352 && f < 357
  const clicked = f >= 357

  return (
    <AbsoluteFill style={{ background: BLUE, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: camActive ? `translate(${camTx}px, ${camTy}px) scale(${camS})` : undefined }}>
        <div
          style={{
            position: 'absolute', left: 0, top: 0, width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily, fontWeight: 600, fontSize: FS, color: '#fff', letterSpacing: -0.4,
            transformOrigin: `${isCentre}px ${CY}px`, transform: `translateX(${txFinal}px) scale(${scale})`,
          }}
        >
          <span style={{ display: 'inline-block', width: leftW, whiteSpace: 'nowrap', opacity: leftOpacity }}>{LEFT}</span>
          <div style={{ width: boxW, height: 50, background: '#fff', borderRadius: 4, overflow: 'hidden', position: 'relative', opacity: boxOpacity, flex: 'none' }}>
            <div style={{ transform: `translateY(${-idx * 50}px)` }}>
              {WORDS.map((w) => (
                <div key={w} style={{ height: 50, lineHeight: '50px', textAlign: 'center', color: BLUE, fontWeight: 700, fontSize: FS - 1, whiteSpace: 'nowrap' }}>
                  {w}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', marginLeft: 10 * lp[0], width: isW, justifyContent: 'flex-start', whiteSpace: 'pre' }}>
            {ls.map((c, i) => (
              <span key={i} style={{ display: 'inline-block', width: (m.letters[i] + (1 - lp[i]) * 8) * lp[i], opacity: lp[i], transform: `translateY(${(1 - lp[i]) * 4}px)` }}>
                {c}
              </span>
            ))}
          </div>
        </div>

        {f >= 283 &&
          RING.map((c, i) => {
            const pop = prog(f, 283 + c.order * 0.8, 283 + c.order * 0.8 + 7, Easing.out(Easing.back(1.4)))
            if (pop <= 0) return null
            const th = ((heroAngle(Math.min(f, 342)) + c.offset) * Math.PI) / 180
            const R = ringR(f)
            const bob = Math.sin(f * 0.11 + i * 1.7) * 5
            const tilt = Math.sin(f * 0.07 + i) * 3
            const x = CX + R * Math.cos(th) - CARD / 2
            const y = CY + R * Math.sin(th) - CARD / 2 + bob
            const isHero = i === 0
            return (
              <div key={c.src} style={{ position: 'absolute', left: x, top: y, width: CARD, height: CARD, padding: 4, background: '#fff', borderRadius: 20, boxShadow: '0 8px 22px rgba(0,0,0,.18)', opacity: clamp01(pop * 1.4), transform: `scale(${0.4 + 0.6 * pop}) rotate(${tilt}deg)` }}>
                <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 16, overflow: 'hidden' }}>
                  <ScreenCrop src={c.src} y0={c.y0} size={CARD - 8} />
                  {isHero && (
                    <>
                      <div style={{ position: 'absolute', inset: 0, opacity: heroHover, background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.14) 55%, rgba(0,0,0,0) 100%)' }} />
                      <div
                        style={{
                          position: 'absolute', top: 7, right: 7, opacity: heroHover,
                          transform: `translateY(${(1 - heroHover) * -4}px) scale(${clicking ? 0.92 : 1})`,
                          background: clicking ? BLUE_PRESSED : BLUE, color: '#fff', fontFamily, fontWeight: 700, fontSize: 9.5, padding: '5px 9px', borderRadius: 999, whiteSpace: 'nowrap',
                        }}
                      >
                        {clicked ? 'Sign up ✓' : 'Sign up'}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}

        {f >= 314 && <Cursor x={cursorX} y={cursorY} scale={(clicking ? 0.82 : 1) / camS} opacity={prog(f, 314, 319)} />}
      </div>
    </AbsoluteFill>
  )
}

/* ───────────── Phone demo (steps 1-4): real screen in a rounded card, push-in camera, cursor, captions ───────────── */

const K1 = 520 / 844 // rest scale: the phone is 520px tall in the 576px frame
const TX0 = 300
const TY0 = 288

type Cap = [number, number, string, string]

/** dark toast caption (the reference's "Saved to ..." toast), swaps content with a blur-in reveal */
const CaptionToast: React.FC<{ f: number; caps: Cap[]; hideAt?: number }> = ({ f, caps, hideAt }) => {
  const first = caps[0][0]
  const last = caps[caps.length - 1][1]
  const inP = prog(f, first - 2, first + 9, Easing.out(Easing.back(1.3)))
  const outP = prog(f, (hideAt ?? last) - 4, (hideAt ?? last) + 6, eio)
  if (inP <= 0 || outP >= 1) return null
  return (
    <div style={{ position: 'absolute', left: 560, top: 240, width: 430, height: 98, opacity: inP * (1 - outP), transform: `translateX(${(1 - inP) * 30}px) scale(${0.94 + 0.06 * inP})` }}>
      <div style={{ position: 'absolute', inset: 0, background: '#232323', borderRadius: 20, boxShadow: '0 18px 44px rgba(0,0,0,.32)' }} />
      <div style={{ position: 'absolute', left: 18, top: 17, width: 64, height: 64, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Img src={staticFile('img/bag.png')} style={{ width: 38, height: 38 * (209 / 204) }} />
      </div>
      {caps.map((c, i) => {
        const a = prog(f, c[0], c[0] + 8)
        const q = prog(f, c[1] - 3, c[1] + 4, eio)
        if (a <= 0 || q >= 1) return null
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: 20, right: 14, color: '#fff', opacity: 1 - q, transform: `translateY(${-q * 14}px)`, fontFamily }}>
            <RevealText f={f} start={c[0]} per={0.45} text={c[2]} style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: 1.6, color: '#9EC9FF', display: 'block', marginBottom: 6 }} />
            <RevealText f={f} start={c[0] + 2} per={0.8} text={c[3]} style={{ fontSize: 22, fontWeight: 700, display: 'block', lineHeight: 1.15 }} />
          </div>
        )
      })}
    </div>
  )
}

const PhoneDemo: React.FC<{ f: number; d: any }> = ({ f, d }) => {
  // ---- camera: screen = T + (P - F) * k, k = K1 * s
  const cam: number[][] = d.cam
  const xs = cam.map((c) => c[0])
  let s = kf(f, xs, cam.map((c) => c[1]), eio)
  let fx = kf(f, xs, cam.map((c) => c[2]), eio)
  let fy = kf(f, xs, cam.map((c) => c[3]), eio)
  let tx = TX0
  let ty = TY0
  // match cut: D1 starts exactly on the ring's hero card (square window on the campus screen) and unfolds
  const INTRO = { s: 315 / 390 / K1, fx: 195, fy: 120 + 195, tx: 514, ty: 296, size: 315 }
  let u = 1
  if (d.intro) {
    const p = prog(f, 0, 30, eo)
    s = INTRO.s + (s - INTRO.s) * p
    fx = INTRO.fx + (fx - INTRO.fx) * p
    fy = INTRO.fy + (fy - INTRO.fy) * p
    tx = INTRO.tx + (TX0 - INTRO.tx) * p
    ty = INTRO.ty + (TY0 - INTRO.ty) * p
    u = prog(f, 0, 16, eio)
  }
  const k = K1 * s
  const cardL = tx - fx * k
  const cardT = ty - fy * k
  const cardW = 390 * k
  const cardH = 844 * k

  // ---- container rect (unfold at the start, morph into the order-placed toast at the end)
  let rL = cardL, rT = cardT, rW = cardW, rH = cardH
  let radius = 30 * s
  let ring = 5 * s
  let bgc = '#F7F7F7'
  let shotsOpacity = 1
  let m = 0
  if (d.intro && u < 1) {
    const wL = INTRO.tx - INTRO.size / 2
    const wT = INTRO.ty - INTRO.size / 2
    rL = wL + (cardL - wL) * u
    rT = wT + (cardT - wT) * u
    rW = INTRO.size + (cardW - INTRO.size) * u
    rH = INTRO.size + (cardH - INTRO.size) * u
    radius = 50 + (30 * s - 50) * u
  }
  if (d.morph) {
    m = prog(f, d.morph[0], d.morph[1], eio)
    if (m > 0) {
      const toast = { x: 220, y: 218, w: 584, h: 140 }
      rL = rL + (toast.x - rL) * m
      rT = rT + (toast.y - rT) * m
      rW = rW + (toast.w - rW) * m
      rH = rH + (toast.h - rH) * m
      radius = radius + (20 - radius) * m
      ring = ring * (1 - m)
      bgc = interpolateColors(m, [0, 0.55, 1], ['#F7F7F7', '#8A8A8A', '#232323'])
      shotsOpacity = 1 - clamp01(m * 2.4)
    }
  }

  // ---- screenshot transition state
  const shots: { f: number; src: string; tr: string }[] = d.shots
  let idx = 0
  for (let i = 0; i < shots.length; i++) if (shots[i].f <= f) idx = i
  const cur = shots[idx]
  const prev = idx > 0 ? shots[idx - 1] : null
  const tdur = cur.tr === 'slide' ? 10 : cur.tr === 'scroll' ? 14 : 0
  const p = tdur ? eo(clamp01((f - cur.f) / tdur)) : 1
  const slideY = cur.tr === 'scroll' ? 30 : 7
  const layer = (extra: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', left: cardL - rL, top: cardT - rT, width: cardW, height: cardH, ...extra })

  // ---- cursor
  const cur2: number[][] = d.cursor
  const cxs = cur2.map((c) => c[0])
  const cx = kf(f, cxs, cur2.map((c) => c[1]), eio)
  const cy = kf(f, cxs, cur2.map((c) => c[2]), eio)
  const curX = tx + (cx - fx) * k
  const curY = ty + (cy - fy) * k
  const cursorOp = prog(f, cxs[0], cxs[0] + 5) * (1 - prog(f, d.morph ? d.morph[0] - 4 : 1e9, d.morph ? d.morph[0] + 2 : 1e9))
  const tapping = (d.taps as number[]).some((t) => f >= t && f < t + 5)
  const ripples = (d.taps as number[]).filter((t) => f >= t && f < t + 16)

  // backdrop: pre-blurred real page, slowly drifting
  const bgIn = d.intro ? prog(f, 0, 18, eo) : 1
  const drift = 1.05 + f * 0.00035

  // spinner on the black Pay button
  let spin: React.ReactNode = null
  if (d.spin && f >= d.spin[0] && f < d.morph[0] + 4) {
    const a = prog(f, d.spin[0], d.spin[0] + 4)
    const px = tx + (d.pay.x - d.pay.w / 2 - fx) * k
    const py = ty + (d.pay.y - d.pay.h / 2 - fy) * k
    spin = (
      <div style={{ position: 'absolute', left: px - rL, top: py - rT, width: d.pay.w * k, height: d.pay.h * k, borderRadius: 8 * k, background: '#111', opacity: a * (1 - m * 3), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner f={f} size={26 * Math.max(1, s * 0.8)} />
      </div>
    )
  }

  return (
    <AbsoluteFill style={{ background: BLUE, overflow: 'hidden', fontFamily }}>
      <Img src={img(d.bg)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: bgIn, transform: `scale(${drift})` }} />

      <div style={{ position: 'absolute', left: rL, top: rT, width: rW, height: rH, borderRadius: radius, overflow: 'hidden', background: bgc, boxShadow: `0 0 0 ${ring}px #fff, 0 22px 60px rgba(0,0,0,${0.3 * (1 - m * 0.4)})` }}>
        <div style={{ opacity: shotsOpacity }}>
          {prev && p < 1 && (
            <Img src={shot(prev.src)} style={layer({ opacity: 1 - p, transform: `translateY(${-p * slideY}%)` })} />
          )}
          <Img src={shot(cur.src)} style={layer({ opacity: prev ? clamp01(p * 1.6) : 1, transform: `translateY(${(1 - p) * slideY}%)` })} />
          {d.intro && f < 14 && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0) 60%)', opacity: 1 - prog(f, 0, 12, eo) }} />}
          {spin}
        </div>
        {d.morph && m > 0.55 && (
          <div style={{ position: 'absolute', left: 22, top: (rH - 120) / 2, width: 104, height: 120, borderRadius: 14, overflow: 'hidden', opacity: prog(f, d.morph[0] + 12, d.morph[1] + 4), background: '#fff' }}>
            <div style={{ width: '100%', height: '100%', backgroundImage: `url(${shot('b_cart')})`, backgroundSize: `${390 * 1.22}px ${844 * 1.22}px`, backgroundPosition: `${-34 * 1.22}px ${-183 * 1.22}px` }} />
          </div>
        )}
      </div>

      {d.toastText && f >= d.toastText && (
        <div style={{ position: 'absolute', left: 220 + 22 + 104 + 28, top: 218 + 36, color: '#fff' }}>
          <RevealText f={f} start={d.toastText} text="Order placed" style={{ fontSize: 22, fontWeight: 400, color: '#E6E6E6', display: 'block', marginBottom: 6 }} />
          <RevealText f={f} start={d.toastText + 7} per={0.8} text="Funds safe in escrow" style={{ fontSize: 27, fontWeight: 700, display: 'block' }} />
        </div>
      )}

      {/* tap ripples + cursor (drawn last so they are always on top) */}
      {ripples.map((t) => {
        const q = prog(f, t, t + 16, eo)
        return <div key={t} style={{ position: 'absolute', left: curX - 26 + 2, top: curY - 26 + 2, width: 52, height: 52, borderRadius: 999, border: `3px solid ${BLUE}`, opacity: 0.7 * (1 - q), transform: `scale(${0.3 + 0.9 * q})` }} />
      })}
      {f >= cxs[0] && <Cursor dark x={curX} y={curY} scale={tapping ? 0.8 : 1} opacity={cursorOp} />}

      <CaptionToast f={f} caps={d.captions} hideAt={d.morph ? d.morph[0] : undefined} />
    </AbsoluteFill>
  )
}

/* ───────────── chapter title cards (the reference's giant "With") ───────────── */

const TitleCard: React.FC<{ f: number; tag: string; word: string; size: number }> = ({ f, tag, word, size }) => {
  const y = kf(f, [0, 1, 2, 3, 5, 21], [150, 250, 270, 284, 300, 306], (t) => t)
  const sc = kf(f, [0, 21], [1, 1.05])
  const tagP = prog(f, 2, 9)
  return (
    <AbsoluteFill style={{ background: BLUE, fontFamily }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: y - 170, textAlign: 'center', color: '#fff', fontWeight: 600, fontSize: 15, letterSpacing: 5, opacity: tagP * 0.85, transform: `translateY(${(1 - tagP) * 8}px)` }}>{tag}</div>
      <div style={{ position: 'absolute', left: 0, width: W, top: y - size * 0.55, height: size * 1.1, lineHeight: `${size * 1.1}px`, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, transform: `scale(${sc})` }}>
        {word}
      </div>
    </AbsoluteFill>
  )
}

/* ───────────── outro: ONE continuous scene (no hard cuts) ─────────────
   "Buy Safely with" blurs in, the line eases up, and the BataMart logo grows in beneath it. */

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const words = ['Buy', 'Safely', 'with']
  const starts = [-2, 6, 14]
  const up = prog(f, 38, 66, eio)
  const textY = -up * 84
  const textS = 1 - up * 0.2
  const bagP = prog(f, 42, 60, Easing.out(Easing.back(1.5)))
  const wmR = prog(f, 54, 76, Easing.out(Easing.cubic))
  const bagH = 66
  const bagW = bagH * BAG_AR
  const wmH = 44
  const wmW = wmH * WM_AR
  const gap = 12 * wmR
  const left = (W - (bagW + gap + wmW * wmR)) / 2
  const cy = 318
  return (
    <AbsoluteFill style={{ background: WHITE, fontFamily }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: 288 - 30 + textY, height: 60, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, transform: `scale(${textS})`, color: BLUE, fontWeight: 700, fontSize: 46, letterSpacing: -0.4 }}>
        {words.map((w, i) => {
          const p = prog(f, starts[i], starts[i] + 9)
          return (
            <span key={w} style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * 9}px)` }}>
              {w}
            </span>
          )
        })}
      </div>
      {bagP > 0 && <Img src={staticFile('img/bag.png')} style={{ position: 'absolute', left, top: cy - bagH / 2, width: bagW, height: bagH, opacity: clamp01(bagP * 1.4), transform: `scale(${0.5 + 0.5 * bagP})` }} />}
      {wmR > 0 && (
        <Img
          src={staticFile('img/wordmark.png')}
          style={{
            position: 'absolute', left: left + bagW + gap, top: cy - wmH / 2, width: wmW, height: wmH,
            WebkitMaskImage: `linear-gradient(90deg, #000 ${Math.max(0, wmR * 112 - 14)}%, transparent ${wmR * 112}%)`,
            maskImage: `linear-gradient(90deg, #000 ${Math.max(0, wmR * 112 - 14)}%, transparent ${wmR * 112}%)`,
          }}
        />
      )}
      <div style={{ position: 'absolute', left: 0, width: W, top: cy + 56, textAlign: 'center', fontSize: 21, fontWeight: 600, letterSpacing: 1.2, color: BLUE }}>
        <RevealText f={f} start={84} per={0.9} text="Sign up free at batamart.com" />
      </div>
    </AbsoluteFill>
  )
}

/* ───────────── root ───────────── */

export const Promo: React.FC = () => {
  const f = useCurrentFrame()
  const [handle] = useState(() => delayRender('fonts'))
  const [ready, setReady] = useState(false)
  useEffect(() => {
    waitUntilDone().then(() => {
      setReady(true)
      continueRender(handle)
    })
  }, [handle])

  const m = useMemo<Meas | null>(() => {
    if (!ready) return null
    const mt = (text: string, weight: number, size: number) => measureText({ text, fontFamily, fontWeight: String(weight), fontSize: size, letterSpacing: '-0.4px' }).width
    return {
      words: WORDS.map((w) => mt(w, 700, FS - 1)),
      left: mt(LEFT, 600, FS),
      letters: ISTXT.split('').map((c) => (c === ' ' ? FS * 0.28 : mt(c, 600, FS))),
      is: mt(ISTXT, 600, FS),
    }
  }, [ready])

  if (!m) return <AbsoluteFill style={{ background: PAPER }} />

  const at = (a: number[]) => f - a[0]
  let scene: React.ReactNode
  if (f < SEG.open[1]) scene = <Scene1 f={f} />
  else if (f < SEG.blue[1]) scene = <BlueScene f={f} m={m} />
  else if (f < SEG.d1[1]) scene = <PhoneDemo f={at(SEG.d1)} d={D1} />
  else if (f < SEG.t2[1]) scene = <TitleCard f={at(SEG.t2)} tag="STEP 2 OF 4" word="Address" size={176} />
  else if (f < SEG.d2[1]) scene = <PhoneDemo f={at(SEG.d2)} d={D2} />
  else if (f < SEG.t3[1]) scene = <TitleCard f={at(SEG.t3)} tag="STEP 3 OF 4" word="Shop" size={250} />
  else if (f < SEG.d3[1]) scene = <PhoneDemo f={at(SEG.d3)} d={D3} />
  else if (f < SEG.t4[1]) scene = <TitleCard f={at(SEG.t4)} tag="STEP 4 OF 4" word="Buy" size={260} />
  else if (f < SEG.d4[1]) scene = <PhoneDemo f={at(SEG.d4)} d={D4} />
  else scene = <Outro f={at(SEG.out)} />

  return <AbsoluteFill>{scene}</AbsoluteFill>
}
