import React, { useEffect, useMemo, useState } from 'react'
import {
  AbsoluteFill,
  Audio,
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

/* ──────────────────────────────────────────────────────────────────────────
   BataMart promo — remake of the reference motion video, frame for frame.
   1024x576 @ 30fps, 623 frames. Every keyframe below is a frame number of the
   reference (see ../MOTION_BREAKDOWN.md). Hard cuts: 152 368 524 555 573 584 596
   ────────────────────────────────────────────────────────────────────────── */

const { fontFamily, waitUntilDone } = loadFont('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
})

const W = 1024
const H = 576
const BLUE = '#1E90FF' // BataMart brand blue (replaces the reference's red)
const BLUE_PRESSED = '#1273D6'
const PAPER = '#F7F7F7'
const WHITE = '#FDFDFD'

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const eo = Easing.bezier(0.16, 1, 0.3, 1) // expo-style ease-out (entrances)
const eio = Easing.bezier(0.65, 0, 0.35, 1) // rolls / morphs
const kf = (
  f: number,
  xs: number[],
  ys: number[],
  easing?: (t: number) => number,
) =>
  interpolate(f, xs, ys, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  })
const prog = (f: number, a: number, b: number, e: (t: number) => number = eo) =>
  e(clamp01((f - a) / (b - a)))

const img = (n: string) => staticFile(`img/${n}.jpg`)
const BAG_AR = 204 / 209
const WM_AR = 550 / 102

/* ───────────── shared bits ───────────── */

const Cursor: React.FC<{ x: number; y: number; dark?: boolean; scale?: number; opacity?: number }> = ({
  x,
  y,
  dark,
  scale = 1,
  opacity = 1,
}) => (
  <svg
    width={38}
    height={38}
    viewBox="0 0 24 28"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: '2px 2px',
      filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.35))',
    }}
  >
    <path
      d="M2 2 L2 22 L7.2 17.2 L10.8 25.2 L14 23.8 L10.4 15.9 L17.6 15.6 Z"
      fill={dark ? '#141414' : '#FFFFFF'}
      stroke={dark ? '#FFFFFF' : '#141414'}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  </svg>
)

const Spinner: React.FC<{ f: number; size?: number }> = ({ f, size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{ transform: `rotate(${(f * 30) % 360}deg)` }}
  >
    <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="42 60" />
  </svg>
)

/** Per-character blur-in, left to right. */
const RevealText: React.FC<{
  text: string
  f: number
  start: number
  per?: number
  dur?: number
  style?: React.CSSProperties
}> = ({ text, f, start, per = 0.9, dur = 7, style }) => (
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

/* ───────────── Scene 1 : logo zoom-out, lockup, masonry (0–151) ───────────── */

const COLS: [string, number][][] = [
  [['m036', 230], ['m005', 310], ['m075', 170], ['m016', 220], ['m057', 300]],
  [['m048', 300], ['m028', 200], ['m087', 300], ['m044', 200], ['m007', 310]],
  [['m079', 200], ['m066', 320], ['m022', 300], ['m099', 300], ['m039', 200]],
  [['m006', 310], ['m032', 200], ['m064', 300], ['m019', 220], ['m046', 250]],
]
const CARD_W = 206
const GAP = 16
const GRID_X = 102

const mTop = (f: number) =>
  f < 108
    ? kf(f, [76, 78, 84, 90, 96, 102, 108], [330, 300, 184, 138, 118, 108, 88])
    : 88 + (-760 - 88) * prog(f, 108, 152, Easing.bezier(0.4, 0, 0.1, 1))

const lockupY = (f: number) =>
  f <= 108
    ? kf(f, [72, 78, 84, 90, 96, 102, 108], [288, 250, 132, 88, 70, 64, 42])
    : 42 + (mTop(f) - 88)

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
      {/* masonry */}
      {COLS.map((col, c) => {
        let y = 0
        return col.map(([id, h], r2) => {
          const top = y
          y += h + GAP
          const start = 76 + (3 - c) * 3 + r2 * 9
          const p = prog(f, start, start + 8)
          if (p <= 0) return null
          return (
            <div
              key={`${c}-${r2}`}
              style={{
                position: 'absolute',
                left: GRID_X + c * (CARD_W + GAP),
                top: mt + top + (1 - p) * 36,
                width: CARD_W,
                height: h,
                borderRadius: 14,
                overflow: 'hidden',
                opacity: p,
                background: '#ddd',
              }}
            >
              <Img src={img(id)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )
        })
      })}

      {/* logo → lockup */}
      {cy > -80 && (
        <>
          <Img
            src={staticFile('img/bag.png')}
            style={{
              position: 'absolute',
              left,
              top: cy - bagH / 2,
              width: bagW,
              height: bagH,
              transform: `rotate(${rot}deg)`,
            }}
          />
          {r > 0 && (
            <Img
              src={staticFile('img/wordmark.png')}
              style={{
                position: 'absolute',
                left: left + bagW + gap,
                top: cy - wmH / 2,
                width: wmW,
                height: wmH,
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

/* ───────────── Scenes 2-4 : rolling words, zoom, ring of cards (152–367) ───────────── */

const FS = 34
const WORDS = ['Products', 'Food', 'Fashion', 'Deals', 'All You Need']
const RING: { id: string; offset: number; order: number }[] = [
  { id: 'q001', offset: 0, order: 3 }, // hero: sneaker (gets "Add to cart")
  { id: 'qticket', offset: 60, order: 4 }, // events (BataMart ticket)
  { id: 'q112', offset: 120, order: 5 }, // electronics
  { id: 'm049', offset: 180, order: 2 }, // perfume
  { id: 'm004', offset: 240, order: 1 }, // phone
  { id: 'm012', offset: 300, order: 0 }, // watch
]
const CX = 530
const CY = 288
const CARD = 134

const heroAngle = (f: number) =>
  kf(f, [288, 294, 300, 306, 312, 318, 324, 330, 336, 342], [-58, -53, -46, -37, -27, -17, -9, -2, 2, 2])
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

  // letter-by-letter "Is Here" with tightening tracking
  const ls = 'Is Here'.split('')
  const lp = ls.map((_, i) => prog(f, 240 + i * 1.5, 240 + i * 1.5 + 7))
  const isW = ls.reduce((a, _, i) => a + (m.letters[i] + (1 - lp[i]) * 8) * lp[i], 0)
  const isFull = m.is

  // final (fully-typed, unscaled) geometry → where "Is Here" sits
  const rowFull = boxWs[4] + 10 + isFull
  const isCentre = (W - rowFull) / 2 + boxWs[4] + 10 + isFull / 2

  // zoom about "Is Here": push in 252→260 (scale 1→2.7), hold, pull back 282→289 (→1.32)
  const sFn = f < 282 ? prog(f, 252, 260) : 0
  const scale = f < 282 ? 1 + 1.7 * sFn : 2.7 - 1.38 * prog(f, 282, 289, eio)
  // "Is Here" is pulled to x=552 while zoomed, then glides to x=530 as it settles
  const txFinal = f < 282 ? (552 - isCentre) * sFn : 552 - isCentre + (530 - 552) * prog(f, 282, 289, eio)

  // camera onto the hero card (f326 → f366)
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

  // "Add to cart" pill centre in card space (card has 4px padding, pill is inset 7px from the corner)
  const hp = hatWorld(Math.min(f, 342))
  const pillX = hp.x - CARD / 2 + (CARD - 4 - 7 - 35)
  const pillY = hp.y - CARD / 2 + Math.sin(f * 0.11) * 5 + (4 + 7 + 11)
  const reach = prog(f, 316, 338, eio) // 0 = far away, 1 = on the button
  const cursorX = pillX + 14 + (1 - reach) * 190
  const cursorY = pillY + 4 + (1 - reach) * 150
  const clicking = f >= 352 && f < 357
  const added = f >= 357

  return (
    <AbsoluteFill style={{ background: BLUE, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '0 0',
          transform: camActive ? `translate(${camTx}px, ${camTy}px) scale(${camS})` : undefined,
        }}
      >
        {/* headline row */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: W,
            height: H,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily,
            fontWeight: 600,
            fontSize: FS,
            color: '#fff',
            letterSpacing: -0.4,
            transformOrigin: `${isCentre}px ${CY}px`,
            transform: `translateX(${txFinal}px) scale(${scale})`,
          }}
        >
          <span style={{ display: 'inline-block', width: leftW, whiteSpace: 'nowrap', opacity: leftOpacity, overflow: 'visible' }}>
            Thousands of
          </span>
          <div
            style={{
              width: boxW,
              height: 50,
              background: '#fff',
              borderRadius: 4,
              overflow: 'hidden',
              position: 'relative',
              opacity: boxOpacity,
              flex: 'none',
            }}
          >
            <div style={{ transform: `translateY(${-idx * 50}px)` }}>
              {WORDS.map((w, i) => (
                <div
                  key={w}
                  style={{
                    height: 50,
                    lineHeight: '50px',
                    textAlign: 'center',
                    color: BLUE,
                    fontWeight: 700,
                    fontSize: FS - 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {w}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', marginLeft: 10 * lp[0], width: isW, justifyContent: 'flex-start', whiteSpace: 'pre' }}>
            {ls.map((c, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  width: (m.letters[i] + (1 - lp[i]) * 8) * lp[i],
                  opacity: lp[i],
                  transform: `translateY(${(1 - lp[i]) * 4}px)`,
                  overflow: 'visible',
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* ring of category cards */}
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
              <div
                key={c.id}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: CARD,
                  height: CARD,
                  padding: 4,
                  background: '#fff',
                  borderRadius: 20,
                  boxShadow: '0 8px 22px rgba(0,0,0,.18)',
                  opacity: clamp01(pop * 1.4),
                  transform: `scale(${0.4 + 0.6 * pop}) rotate(${tilt}deg)`,
                }}
              >
                <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 16, overflow: 'hidden' }}>
                  <Img src={img(c.id)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {isHero && (
                    <>
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          opacity: heroHover,
                          background: 'linear-gradient(180deg, rgba(0,0,0,.62) 0%, rgba(0,0,0,.18) 55%, rgba(0,0,0,0) 100%)',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: 7,
                          right: 7,
                          opacity: heroHover,
                          transform: `translateY(${(1 - heroHover) * -4}px) scale(${clicking ? 0.92 : 1})`,
                          background: clicking ? BLUE_PRESSED : BLUE,
                          color: '#fff',
                          fontFamily,
                          fontWeight: 700,
                          fontSize: 9.5,
                          padding: '5px 9px',
                          borderRadius: 999,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {added ? 'Added ✓' : 'Add to cart'}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}

        {/* cursor: lives in card space, so it lands exactly on the button at any zoom */}
        {f >= 314 && (
          <Cursor
            x={cursorX}
            y={cursorY}
            scale={(clicking ? 0.82 : 1) / camS}
            opacity={prog(f, 314, 319)}
          />
        )}
      </div>
    </AbsoluteFill>
  )
}

/* ───────────── Scene 5 : checkout modal → order-placed toast (368–523) ───────────── */

const NOTE = 'Size 43 please, deliver to Hostel B'

// Pre-baked (see scripts/make-page-blur.cjs): a static blurred image avoids live CSS blur,
// which can leave faint tile seams in headless renders.
const BlurredPage: React.FC<{ scale: number; tx: number }> = ({ scale, tx }) => (
  <Img
    src={staticFile('img/page-blur.png')}
    style={{
      position: 'absolute',
      left: -40,
      top: -40,
      width: W + 80,
      height: H + 80,
      transform: `translateX(${tx}px) scale(${scale})`,
      transformOrigin: '30% 40%',
    }}
  />
)

const CheckoutScene: React.FC<{ f: number }> = ({ f }) => {
  const modalIn = prog(f, 368, 378)
  const typed = Math.floor(kf(f, [376, 414], [0, NOTE.length]))
  const caretOn = f < 432 && Math.floor(f / 8) % 2 === 0
  const btnSolid = kf(f, [378, 384], [0, 1])
  const pressed = f >= 426 && f < 432
  const spinOn = prog(f, 432, 437)
  const labelOp = 1 - spinOn
  const modalVisible = f < 459
  const morph = f >= 458

  // modal → toast rectangle
  const rx = kf(f, [458, 459, 461, 464, 486], [186, 256, 286, 304, 228], eio)
  const ry = kf(f, [458, 459, 461, 464, 486], [80, 158, 190, 212, 220], eio)
  const rw = kf(f, [458, 459, 461, 464, 486], [652, 512, 452, 416, 572], eio)
  const rh = kf(f, [458, 459, 461, 464, 486], [414, 256, 190, 150, 140], eio)
  const rc = interpolateColors(f, [458, 459, 464, 486], ['#FFFFFF', '#8E8E8E', '#3A3A3A', '#232323'])

  // thumbnail (screen space)
  const tX = kf(f, [458, 464, 486], [374, 344, 252], eio)
  const tY = kf(f, [458, 464, 486], [166, 242, 232], eio)
  const tW = kf(f, [458, 464, 486], [276, 112, 106], eio)
  const tH = kf(f, [458, 464, 486], [154, 82, 116], eio)
  const tBg = interpolateColors(f, [458, 464], ['#F4F4F4', '#FFFFFF'])

  // camera push after the toast lands
  const bgScale = kf(f, [368, 470, 523], [1.03, 1.03, 1.2], eio)
  const bgTx = kf(f, [470, 523], [0, -40], eio)
  const toastTx = kf(f, [486, 523], [0, -54], eio)

  return (
    <AbsoluteFill style={{ background: '#E4E4E4', fontFamily, overflow: 'hidden' }}>
      <BlurredPage scale={bgScale} tx={bgTx} />

      {/* modal / toast body */}
      <div
        style={{
          position: 'absolute',
          left: rx + (f >= 486 ? toastTx : 0),
          top: ry,
          width: rw,
          height: rh,
          background: rc,
          borderRadius: f < 458 ? 26 : 20,
          boxShadow: f < 459 ? '0 30px 80px rgba(0,0,0,.28)' : '0 14px 36px rgba(0,0,0,.28)',
          opacity: modalIn,
          transform: f < 378 ? `scale(${0.92 + 0.08 * modalIn})` : undefined,
          transformOrigin: '50% 50%',
        }}
      >
        {modalVisible && (
          <>
            <div style={{ position: 'absolute', top: 22, left: 0, right: 0, textAlign: 'center', fontSize: 26, fontWeight: 700, color: '#111' }}>
              Checkout
            </div>
            <svg style={{ position: 'absolute', top: 24, right: 34 }} width={24} height={24} viewBox="0 0 24 24">
              <path d="M4 4 L20 20 M20 4 L4 20" stroke="#222" strokeWidth={2} strokeLinecap="round" />
            </svg>
            {/* note-to-seller field */}
            <div
              style={{
                position: 'absolute',
                left: 36,
                right: 36,
                top: 260,
                height: 80,
                border: '1.5px solid #BDBDBD',
                borderRadius: 10,
                background: '#fff',
              }}
            >
              <div style={{ position: 'absolute', left: 14, top: 10, fontSize: 11, fontWeight: 500, color: '#6B6B6B' }}>Note to seller</div>
              <div style={{ position: 'absolute', left: 14, top: 36, fontSize: 16, fontWeight: 500, color: '#111', whiteSpace: 'pre' }}>
                {NOTE.slice(0, typed)}
                <span style={{ opacity: caretOn ? 1 : 0, color: '#111' }}>|</span>
              </div>
            </div>
            {/* pay button */}
            <div
              style={{
                position: 'absolute',
                left: 36,
                right: 36,
                top: 352,
                height: 42,
                borderRadius: 6,
                background: pressed ? BLUE_PRESSED : interpolateColors(btnSolid, [0, 1], ['#A5D1FF', BLUE]),
                transform: pressed ? 'scale(0.985)' : undefined,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              <span style={{ opacity: labelOp }}>Pay securely  ·  ₦3,800</span>
              {spinOn > 0 && (
                <div style={{ position: 'absolute', opacity: spinOn }}>
                  <Spinner f={f} />
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* thumbnail lives above both modal and toast */}
      {f >= 372 && (
        <div
          style={{
            position: 'absolute',
            left: tX + (f >= 486 ? toastTx : 0),
            top: tY,
            width: tW,
            height: tH,
            borderRadius: f < 458 ? 10 : 14,
            background: tBg,
            overflow: 'hidden',
            opacity: modalIn,
          }}
        >
          <Img src={img('q001')} style={{ width: '100%', height: '100%', objectFit: f < 458 ? 'contain' : 'cover' }} />
        </div>
      )}

      {/* lingering ghost title during the morph */}
      {f >= 459 && f < 472 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: ry - 36, textAlign: 'center', fontSize: 24, fontWeight: 700, color: '#fff', opacity: 0.55 * (1 - prog(f, 459, 472, (t) => t)) }}>
          Checkout
        </div>
      )}

      {/* toast copy */}
      {morph && f >= 474 && (
        <div style={{ position: 'absolute', left: 252 + 106 + 26 + toastTx, top: 246, color: '#fff' }}>
          <RevealText f={f} start={474} text="Order placed" style={{ fontSize: 20, fontWeight: 400, color: '#E6E6E6', display: 'block', marginBottom: 6 }} />
          <RevealText f={f} start={481} per={0.8} text="Funds safe in escrow" style={{ fontSize: 24, fontWeight: 700, display: 'block' }} />
        </div>
      )}

      {/* cursor: drawn LAST so it is always on top of the modal. It travels to the middle
          of the "Pay securely" button (x 222-802, y 432-474), rests there, presses at f426. */}
      {f >= 388 && f < 470 && (
        <Cursor
          dark
          x={kf(f, [390, 396, 402, 408, 414, 420, 444, 450, 456, 464], [740, 660, 610, 580, 566, 560, 560, 540, 470, 430], eio)}
          y={kf(f, [390, 396, 402, 408, 414, 420, 444, 450, 456, 464], [540, 506, 486, 468, 458, 454, 454, 470, 524, 560], eio)}
          scale={pressed ? 0.8 : 1}
          opacity={prog(f, 388, 392) * (1 - prog(f, 462, 468))}
        />
      )}
    </AbsoluteFill>
  )
}

/* ───────────── Scenes 6-8 : tagline, "With", logo sting (524–622) ───────────── */

const Tagline: React.FC<{ f: number }> = ({ f }) => {
  const words = ['Buy', 'Safely']
  const starts = [521, 529]
  const drift = kf(f, [540, 554], [0, 10])
  return (
    <AbsoluteFill style={{ background: WHITE, fontFamily, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', gap: 12, transform: `translateY(${drift}px)`, color: BLUE, fontWeight: 700, fontSize: 34, letterSpacing: -0.3 }}>
        {words.map((w, i) => {
          const p = prog(f, starts[i], starts[i] + 9)
          return (
            <span key={w} style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * 9}px)` }}>
              {w}
            </span>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

const WithScene: React.FC<{ f: number }> = ({ f }) => {
  const y = kf(f, [555, 556, 557, 558, 560, 572], [144, 238, 258, 268, 284, 292], (t) => t)
  const s = kf(f, [555, 572], [1, 1.05])
  return (
    <AbsoluteFill style={{ background: BLUE, fontFamily }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: y - 150,
          height: 300,
          lineHeight: '300px',
          textAlign: 'center',
          color: '#fff',
          fontWeight: 800,
          fontSize: 300,
          letterSpacing: -8,
          transform: `scale(${s})`,
        }}
      >
        With
      </div>
    </AbsoluteFill>
  )
}

const LogoSting: React.FC<{ f: number }> = ({ f }) => {
  if (f < 584) {
    const s = kf(f, [573, 583], [1, 1.03])
    const h = 300
    return (
      <AbsoluteFill style={{ background: WHITE }}>
        <Img
          src={staticFile('img/bag.png')}
          style={{ position: 'absolute', left: (W - h * BAG_AR) / 2, top: (H - h) / 2, width: h * BAG_AR, height: h, transform: `scale(${s})` }}
        />
      </AbsoluteFill>
    )
  }
  if (f < 596) {
    const s = kf(f, [584, 595], [1, 1.025])
    const w = 700
    return (
      <AbsoluteFill style={{ background: BLUE }}>
        <Img
          src={staticFile('img/wordmark-white.png')}
          style={{ position: 'absolute', left: (W - w) / 2, top: (H - w / WM_AR) / 2, width: w, height: w / WM_AR, transform: `scale(${s})` }}
        />
      </AbsoluteFill>
    )
  }
  const bagH = 46
  const bagW = bagH * BAG_AR
  const wmH = 30
  const wmW = wmH * WM_AR
  const total = bagW + 10 + wmW
  const left = (W - total) / 2
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Img src={staticFile('img/bag.png')} style={{ position: 'absolute', left, top: H / 2 - bagH / 2, width: bagW, height: bagH }} />
      <Img src={staticFile('img/wordmark.png')} style={{ position: 'absolute', left: left + bagW + 10, top: H / 2 - wmH / 2, width: wmW, height: wmH }} />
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
    const mt = (text: string, weight: number, size: number) =>
      measureText({ text, fontFamily, fontWeight: String(weight), fontSize: size, letterSpacing: '-0.4px' }).width
    return {
      words: WORDS.map((w) => mt(w, 700, FS - 1)),
      left: mt('Thousands of', 600, FS),
      letters: 'Is Here'.split('').map((c) => (c === ' ' ? FS * 0.28 : mt(c, 600, FS))),
      is: mt('Is Here', 600, FS),
    }
  }, [ready])

  if (!m) return <AbsoluteFill style={{ background: PAPER }} />

  let scene: React.ReactNode
  if (f < 152) scene = <Scene1 f={f} />
  else if (f < 368) scene = <BlueScene f={f} m={m} />
  else if (f < 524) scene = <CheckoutScene f={f} />
  else if (f < 555) scene = <Tagline f={f} />
  else if (f < 573) scene = <WithScene f={f} />
  else scene = <LogoSting f={f} />

  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/original.mp3')} />
      {scene}
    </AbsoluteFill>
  )
}
