const fs = require('fs')
const edit = (file, fn) => { let s = fs.readFileSync(file, 'utf8'); s = fn(s); fs.writeFileSync(file, s) }
const rep = (s, a, b) => { if (!s.includes(a)) console.log('MISSING:', a.slice(0, 80)); return s.split(a).join(b) }

/* ── timeline: one continuous outro scene ── */
edit('src/timeline.js', (s) => {
  s = s.replace(/  tag: \[1432, 1463\][^\n]*\n  with: [^\n]*\n  bag: [^\n]*\n  word: [^\n]*\n  end: [^\n]*\n/, "  out: [1432, 1562], // ONE continuous scene: 'Buy Safely with' -> BataMart logo grows in -> url\n")
  s = rep(s, "for (const k of ['blue', 'd1', 't2', 'd2', 't3', 'd3', 't4', 'd4', 'tag', 'with', 'bag', 'word', 'end']) add('cut', SEG[k][0])", "for (const k of ['blue', 'd1', 't2', 'd2', 't3', 'd3', 't4', 'd4', 'out']) add('cut', SEG[k][0])")
  s = s.replace(/  add\('wordIn', SEG\.tag\[0\] \+ 2\);[^\n]*\n/, "  add('wordIn', SEG.out[0] + 1); add('wordIn', SEG.out[0] + 9); add('wordIn', SEG.out[0] + 17); add('logo', SEG.out[0] + 40); add('end', SEG.out[0] + 74)\n")
  return s
})

/* ── composition: replace Tagline/With/LogoSting with a single Outro ── */
edit('src/Promo.tsx', (s) => {
  const a = s.indexOf('/* ───────────── outro')
  const b = s.indexOf('/* ───────────── root')
  const outro = `/* ───────────── outro: ONE continuous scene (no hard cuts) ─────────────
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
      <div style={{ position: 'absolute', left: 0, width: W, top: 288 - 30 + textY, height: 60, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, transform: \`scale(\${textS})\`, color: BLUE, fontWeight: 700, fontSize: 46, letterSpacing: -0.4 }}>
        {words.map((w, i) => {
          const p = prog(f, starts[i], starts[i] + 9)
          return (
            <span key={w} style={{ opacity: p, filter: \`blur(\${(1 - p) * 8}px)\`, transform: \`translateY(\${(1 - p) * 9}px)\` }}>
              {w}
            </span>
          )
        })}
      </div>
      {bagP > 0 && <Img src={staticFile('img/bag.png')} style={{ position: 'absolute', left, top: cy - bagH / 2, width: bagW, height: bagH, opacity: clamp01(bagP * 1.4), transform: \`scale(\${0.5 + 0.5 * bagP})\` }} />}
      {wmR > 0 && (
        <Img
          src={staticFile('img/wordmark.png')}
          style={{
            position: 'absolute', left: left + bagW + gap, top: cy - wmH / 2, width: wmW, height: wmH,
            WebkitMaskImage: \`linear-gradient(90deg, #000 \${Math.max(0, wmR * 112 - 14)}%, transparent \${wmR * 112}%)\`,
            maskImage: \`linear-gradient(90deg, #000 \${Math.max(0, wmR * 112 - 14)}%, transparent \${wmR * 112}%)\`,
          }}
        />
      )}
      <div style={{ position: 'absolute', left: 0, width: W, top: cy + 56, textAlign: 'center', fontSize: 21, fontWeight: 600, letterSpacing: 1.2, color: BLUE }}>
        <RevealText f={f} start={84} per={0.9} text="Sign up free at batamart.com" />
      </div>
    </AbsoluteFill>
  )
}

`
  s = s.slice(0, a) + outro + s.slice(b)
  s = s.replace(/  else if \(f < SEG\.tag\[1\]\)[\s\S]*?else scene = <LogoSting f=\{at\(SEG\.end\)\} which="end" \/>/, '  else scene = <Outro f={at(SEG.out)} />')
  return s
})

/* ── sound: softer, smoother whooshes; gentler transients; fewer/lighter effect gains ── */
edit('scripts/sound.mjs', (s) => {
  const a = s.indexOf('  whoosh(f, dir = 1')
  const b = s.indexOf('  click(f, v = 1)')
  const whoosh = `  whoosh(f, dir = 1, len = 0.42, v = 1, pan = 0) { // soft air sweep: 2-pole low-passed noise, smooth bell envelope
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
`
  s = s.slice(0, a) + whoosh + s.slice(b)
  s = rep(s, "* 0.9, 0.55 * v)", "* 0.9, 0.3 * v)")
  s = rep(s, "env(t, 0.001, 0.012), 0.22 * v)", "env(t, 0.001, 0.012), 0.06 * v)")
  s = rep(s, "env(t, 0.0005, 0.007), 0.35 * v)", "env(t, 0.0005, 0.007), 0.15 * v)")
  s = rep(s, "env(t, 0.0004, 0.005), 0.5 * v,", "env(t, 0.0004, 0.005), 0.28 * v,")
  s = rep(s, "env(t, 0.002, 0.05), 0.32 * v, rnd() * 0.5)", "env(t, 0.002, 0.05), 0.2 * v, rnd() * 0.5)")
  s = rep(s, "sfx.whoosh(f - 2, 1, 0.22, 0.5 * v)", "sfx.whoosh(f - 2, 1, 0.22, 0.3 * v)")
  s = rep(s, "sfx.whoosh(f + len * FPS, 1, len, 0.9 * v)", "sfx.whoosh(f + len * FPS, 1, len, 0.45 * v)")
  s = rep(s, "sfx.whoosh(f, -1, 0.5, 0.8 * v); put(fr(f), SR * 0.9, (t) => Math.sin(TAU * 110 * t) * env(t, 0.1, 0.25), 0.35 * v)", "sfx.whoosh(f, -1, 0.5, 0.4 * v); put(fr(f), SR * 0.9, (t) => Math.sin(TAU * 110 * t) * env(t, 0.1, 0.25), 0.22 * v)")
  s = rep(s, "case 'zoomout': sfx.whoosh(f + 2, -1, 0.5, 1.1)", "case 'zoomout': sfx.whoosh(f + 2, -1, 0.5, 0.5)")
  s = rep(s, "case 'scroll': sfx.whoosh(f, 1, 0.7, 0.45)", "case 'scroll': sfx.whoosh(f, 1, 0.7, 0.25)")
  s = rep(s, "case 'push': sfx.whoosh(f, 1, 0.38, 0.9)", "case 'push': sfx.whoosh(f, 1, 0.38, 0.45)")
  s = rep(s, "case 'pull': sfx.whoosh(f, -1, 0.3, 0.9)", "case 'pull': sfx.whoosh(f, -1, 0.3, 0.4)")
  s = rep(s, "case 'hover': sfx.whoosh(f, 1, 0.2, 0.4)", "case 'hover': sfx.whoosh(f, 1, 0.2, 0.2)")
  s = rep(s, "case 'swipe': sfx.whoosh(f, 1, 0.26, 0.55)", "case 'swipe': sfx.whoosh(f, 1, 0.26, 0.3)")
  s = rep(s, "case 'whooshIn': sfx.whoosh(f, -1, 0.55, 1.0)", "case 'whooshIn': sfx.whoosh(f, -1, 0.55, 0.45)")
  // outro: no slams; soft pops, sparkle, chime
  s = rep(s, "case 'slam': sfx.slam(f); break\n", "")
  s = rep(s, "case 'wordIn': sfx.pop(f, 0.7)", "case 'wordIn': sfx.pop(f, 0.6)")
  s = rep(s, "const tEnd = fr(SEG.tag[1]) // music resolves into the outro\n", "")
  s = rep(s, "f0 >= SEG.open[1] && f0 < SEG.tag[0]", "f0 >= SEG.open[1] && f0 < SEG.out[0]")
  s = rep(s, "const outro = f0 >= SEG.tag[0]", "const outro = f0 >= SEG.out[0]")
  s = rep(s, "b * BAR / SR * FPS > SEG.with[0]", "b * BAR / SR * FPS > SEG.out[0] + 50")
  s = rep(s, "f0 >= 60 && f0 < SEG.with[0]", "f0 >= 60 && f0 < SEG.out[0] + 50")
  s = rep(s, "put(fr(SEG.end[0]), SR * 3.2", "put(fr(SEG.out[0] + 72), SR * 3.2")
  return s
})
