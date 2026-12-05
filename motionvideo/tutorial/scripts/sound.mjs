// Synthesises the tutorial's soundtrack (music + sound effects) straight from src/timeline.js,
// so every tap / keystroke / cut / zoom lands exactly on its sound.  Output: out/tutorial-audio.wav
//   node scripts/sound.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildEvents, DUR, FPS, SEG, D4 } from '../src/timeline.js'

const SR = 44100
const N = Math.ceil((DUR / FPS) * SR) + SR * 2 // + tail
const L = new Float32Array(N)
const R = new Float32Array(N)
const TAU = Math.PI * 2
const fr = (f) => (f / FPS) * SR // frame -> sample
let seed = 1337
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1

function add(buf, i, v) { if (i >= 0 && i < N) buf[i] += v }
function put(start, len, fn, gain = 1, pan = 0) {
  const s = Math.floor(start)
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4)
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4)
  for (let i = 0; i < len; i++) { const v = fn(i / SR, i); if (v) { add(L, s + i, v * gl); add(R, s + i, v * gr) } }
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d))
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12)

// one-pole filters for noise shaping
function lp(cut) { let y = 0; const a = 1 - Math.exp((-TAU * cut) / SR); return (x) => (y += a * (x - y)) }
function hp(cut) { const l = lp(cut); return (x) => x - l(x) }
function bp(c, q = 1.2) { const a = lp(c * 1.4), b = hp(c / 1.4); return (x) => b(a(x)) * q }

/* ───────────── sound effects ───────────── */
const sfx = {
  cut(f, v = 1) { // low thud + tick
    put(fr(f), SR * 0.3, (t) => Math.sin(TAU * (62 - 20 * t) * t) * env(t, 0.002, 0.07) * 0.9, 0.3 * v)
    const h = hp(5000); put(fr(f), SR * 0.05, (t) => h(rnd()) * env(t, 0.001, 0.012), 0.06 * v)
  },
  whoosh(f, dir = 1, len = 0.42, v = 1, pan = 0) { // soft air sweep: 2-pole low-passed noise, smooth bell envelope
    const n = Math.floor(SR * (len + 0.12)); let a1 = 0, a2 = 0
    put(fr(f) - (dir < 0 ? 0 : n * 0.55), n, (t, i) => {
      const k = i / n
      const c = dir > 0 ? 160 * Math.pow(7, k) : 1300 * Math.pow(0.12, k) // ~160 -> 1100 Hz (or the reverse)
      const a = 1 - Math.exp((-TAU * c) / SR)
      a1 += a * (rnd() - a1); a2 += a * (a1 - a2)
      const e = Math.sin(Math.PI * k) ** 2.2
      return a2 * 3.2 * e
    }, 0.3 * v, pan)
  },
  click(f, v = 1) { // finger tap
    const h = hp(2500)
    put(fr(f), SR * 0.04, (t) => h(rnd()) * env(t, 0.0005, 0.007), 0.15 * v)
    put(fr(f), SR * 0.12, (t) => Math.sin(TAU * 720 * t) * env(t, 0.001, 0.025), 0.3 * v)
    put(fr(f), SR * 0.2, (t) => Math.sin(TAU * (190 - 60 * t) * t) * env(t, 0.001, 0.04), 0.32 * v)
  },
  tick(f, v = 1) { // keystroke
    const k = 0.85 + Math.random() * 0.4
    const h = bp(3200 * k, 2)
    put(fr(f), SR * 0.03, (t) => h(rnd()) * env(t, 0.0004, 0.005), 0.28 * v, (Math.random() - 0.5) * 0.3)
    put(fr(f), SR * 0.04, (t) => Math.sin(TAU * 1500 * k * t) * env(t, 0.0003, 0.006), 0.07 * v)
  },
  focus(f, v = 1) { put(fr(f), SR * 0.1, (t) => Math.sin(TAU * 520 * t) * env(t, 0.002, 0.03), 0.14 * v) },
  pop(f, v = 1) { put(fr(f), SR * 0.16, (t) => Math.sin(TAU * (260 + 900 * (1 - Math.exp(-t * 70))) * t) * env(t, 0.002, 0.05), 0.2 * v, rnd() * 0.5) },
  caption(f, v = 1) { // soft two-note blip as the toast changes
    put(fr(f), SR * 0.2, (t) => (Math.sin(TAU * 988 * t) + 0.3 * Math.sin(TAU * 1976 * t)) * env(t, 0.003, 0.05), 0.1 * v, 0.4)
    put(fr(f) + SR * 0.05, SR * 0.25, (t) => Math.sin(TAU * 1319 * t) * env(t, 0.003, 0.07), 0.09 * v, 0.4)
  },
  roll(f, v = 1) { sfx.whoosh(f - 2, 1, 0.22, 0.3 * v); put(fr(f) + SR * 0.12, SR * 0.1, (t) => Math.sin(TAU * 1200 * t) * env(t, 0.001, 0.02), 0.12 * v) },
  rise(f, len = 1.1, v = 1) { sfx.whoosh(f + len * FPS, 1, len, 0.45 * v) },
  chime(f, v = 1) { // success: bright major arpeggio with bell partials + tail
    const notes = [72, 76, 79, 84, 88]
    notes.forEach((n, i) => {
      const start = fr(f) + i * SR * 0.075
      for (const [mul, g, dec] of [[1, 1, 0.7], [2.76, 0.28, 0.35], [5.4, 0.12, 0.18]])
        put(start, SR * 1.8, (t) => Math.sin(TAU * hz(n) * mul * t) * env(t, 0.002, dec), 0.16 * g * v, -0.4 + i * 0.2)
    })
  },
  slam(f, v = 1) { // heavy logo/word hit
    put(fr(f), SR * 0.7, (t) => Math.sin(TAU * (95 - 55 * (1 - Math.exp(-t * 9))) * t) * env(t, 0.002, 0.22), 0.8 * v)
    const h = hp(900); put(fr(f), SR * 0.5, (t) => h(rnd()) * env(t, 0.001, 0.12), 0.32 * v)
    sfx.whoosh(f - 7, 1, 0.25, 0.6 * v)
  },
  sparkle(f, v = 1) { [88, 91, 95, 100, 103].forEach((n, i) => put(fr(f) + i * SR * 0.05, SR * 0.9, (t) => Math.sin(TAU * hz(n) * t) * env(t, 0.002, 0.22), 0.1 * v, -0.6 + i * 0.3)) },
  spin(f, v = 1) { // processing shimmer: quiet repeating 16ths
    for (let i = 0; i < 8; i++) put(fr(f) + i * SR * 0.125, SR * 0.1, (t) => Math.sin(TAU * hz(76 + (i % 4) * 2) * t) * env(t, 0.002, 0.025), 0.07 * v, 0.2)
  },
  morph(f, v = 1) { sfx.whoosh(f, -1, 0.5, 0.4 * v); put(fr(f), SR * 0.9, (t) => Math.sin(TAU * 110 * t) * env(t, 0.1, 0.25), 0.22 * v) },
}

/* ───────────── music: 120 BPM (1 beat = 15 frames), Am - F - C - G ───────────── */
const BEAT = SR * 0.5
const BAR = BEAT * 4
const CH = [
  { root: 45, tones: [57, 60, 64] }, // Am
  { root: 41, tones: [53, 57, 60] }, // F
  { root: 36, tones: [55, 60, 64] }, // C
  { root: 43, tones: [55, 59, 62] }, // G
]
function music() {
  const total = N / BAR
    for (let b = 0; b < total; b++) {
    const ch = CH[b % 4]
    const t0 = b * BAR
    if (t0 > fr(DUR) + SR) break
    const f0 = (t0 / SR) * FPS
    const inIntro = f0 < SEG.open[1]
    const full = f0 >= SEG.open[1] && f0 < SEG.out[0]
    const outro = f0 >= SEG.out[0]
    // pad
    for (const n of ch.tones) for (const det of [-0.12, 0.1]) {
      put(t0, BAR * 1.05, (t) => {
        const a = Math.min(1, t / 0.35) * Math.max(0, 1 - Math.max(0, t - BAR / SR * 0.9) / (BAR / SR * 0.15))
        return Math.sin(TAU * hz(n + det) * t) * a * (0.5 + 0.5 * Math.sin(TAU * 0.25 * t + n))
      }, inIntro ? 0.045 : 0.03, det * 4)
    }
    // sub bass
    if (!inIntro) for (const [bt, len] of [[0, 1.4], [2.5, 0.8], [3.25, 0.6]]) {
      if (outro && b * BAR / SR * FPS > SEG.out[0] + 50) break
      put(t0 + bt * BEAT, BEAT * len, (t) => Math.sin(TAU * hz(ch.root) * t) * env(t, 0.005, 0.22) + 0.2 * Math.sin(TAU * hz(ch.root + 12) * t) * env(t, 0.005, 0.1), 0.2)
    }
    // arpeggio (8ths)
    const arpOn = f0 >= 60 && f0 < SEG.out[0] + 50
    if (arpOn) for (let i = 0; i < 8; i++) {
      const pat = [0, 1, 2, 1, 0, 1, 2, 1][i]
      const n = ch.tones[pat] + 24 + (i === 4 ? 12 : 0)
      const st = t0 + i * BEAT / 2
      put(st, SR * 0.45, (t) => (Math.sin(TAU * hz(n) * t) + 0.35 * Math.sin(TAU * hz(n) * 2 * t) + 0.12 * Math.sin(TAU * hz(n) * 3.01 * t)) * env(t, 0.002, 0.11), full ? 0.075 : 0.045, i % 2 ? 0.45 : -0.45)
    }
    // drums
    if (full) {
      for (let q = 0; q < 4; q++) {
        const st = t0 + q * BEAT
        put(st, SR * 0.35, (t) => Math.sin(TAU * (48 + 110 * Math.exp(-t * 38)) * t) * env(t, 0.001, 0.13), 0.6) // kick
        if (q % 2 === 1) { const h = bp(1700, 1.6); put(st, SR * 0.2, (t) => h(rnd()) * env(t, 0.001, 0.05) * 2, 0.28) } // clap
        for (const h8 of [0, 0.5]) { const hh = hp(7500); put(st + h8 * BEAT, SR * 0.06, (t) => hh(rnd()) * env(t, 0.0005, 0.012), h8 ? 0.16 : 0.09, 0.3) }
      }
    }
  }
}

/* ───────────── place everything ───────────── */
music()
let lastTick = -99
for (const e of buildEvents()) {
  const f = e.f
  switch (e.type) {
    case 'cut': sfx.cut(f); break
    case 'zoomout': sfx.whoosh(f + 2, -1, 0.5, 0.5); break
    case 'typeword': sfx.sparkle(f); break
    case 'rise': sfx.rise(f); break
    case 'scroll': sfx.whoosh(f, 1, 0.7, 0.25); break
    case 'roll': sfx.roll(f); break
    case 'tick': if (f - lastTick >= 1) { sfx.tick(f, e.v ?? 1); lastTick = f } break
    case 'push': sfx.whoosh(f, 1, 0.38, 0.45); break
    case 'pull': sfx.whoosh(f, -1, 0.3, 0.4); break
    case 'pop': sfx.pop(f); break
    case 'hover': sfx.whoosh(f, 1, 0.2, 0.2); break
    case 'click': sfx.click(f); break
    case 'swipe': sfx.whoosh(f, 1, 0.26, 0.3); break
    case 'focus': sfx.focus(f); break
    case 'caption': sfx.caption(f); break
    case 'whooshIn': sfx.whoosh(f, -1, 0.55, 0.45); break
    case 'spin': sfx.spin(f); break
    case 'morph': sfx.morph(f); break
    case 'success': sfx.chime(f, 1.2); break
    case 'wordIn': sfx.pop(f, 0.6); break
        case 'logo': sfx.sparkle(f, 0.9); break
    case 'end': sfx.chime(f - 4, 0.7); break
  }
}
// final warm chord under the end card
for (const n of [57, 64, 69, 72]) put(fr(SEG.out[0] + 72), SR * 3.2, (t) => Math.sin(TAU * hz(n) * t) * env(t, 0.05, 0.9), 0.06, (n % 3) - 1)

// master: gentle soft-clip limiter + fade out
let peak = 0
for (let i = 0; i < N; i++) {
  const t = i / SR, end = DUR / FPS + 1.6
  const fade = t > end - 1.6 ? Math.max(0, (end - t) / 1.6) : 1
  L[i] = Math.tanh(L[i] * 1.15) * fade
  R[i] = Math.tanh(R[i] * 1.15) * fade
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const norm = 0.89 / Math.max(peak, 1e-6)

// write 16-bit stereo WAV
const outLen = Math.ceil((DUR / FPS) * SR + SR * 1.5)
const data = Buffer.alloc(outLen * 4)
for (let i = 0; i < outLen; i++) {
  data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * norm * 32767))), i * 4)
  data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * norm * 32767))), i * 4 + 2)
}
const hdr = Buffer.alloc(44)
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20)
hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(data.length, 40)
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', 'tutorial-audio.wav')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, Buffer.concat([hdr, data]))
console.log('wrote', out, (outLen / SR).toFixed(1) + 's', 'peak', peak.toFixed(2))
void D4
