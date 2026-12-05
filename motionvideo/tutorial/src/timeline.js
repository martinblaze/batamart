// Single source of truth for the tutorial's timing. Used by the Remotion composition (picture)
// AND by scripts/sound.mjs (audio), so every tap / keystroke / cut lands exactly on its sound.
// All shot coordinates are CSS pixels of the 390x844 phone screenshots (see public/shots).

export const FPS = 30
export const W = 1024
export const H = 576

// scene boundaries (absolute frames). 0-368 mirrors the reference video's timing exactly.
export const SEG = {
  open: [0, 152], // logo zoom-out, lockup, masonry of real products
  blue: [152, 368], // rolling words, zoom, ring of real screens, hover + click
  d1: [368, 628], // step 1: sign up + verify
  t2: [628, 650], // giant "Address"
  d2: [650, 890], // step 2: delivery address + password
  t3: [890, 912], // giant "Shop"
  d3: [912, 1120], // step 3: marketplace + search + product
  t4: [1120, 1142], // giant "Buy"
  d4: [1142, 1432], // step 4: note, add to cart, checkout, pay, order placed
  out: [1432, 1562], // ONE continuous scene: 'Buy Safely with' -> BataMart logo grows in -> url
}
export const DUR = 1562

/** typed sequence: shot 00 is the focused-empty field, then one shot per `step` frames */
const typ = (prefix, n, f0, step, pad = 2) =>
  Array.from({ length: n + 1 }, (_, i) => ({
    f: f0 + i * step,
    src: `${prefix}_${String(i).padStart(pad, '0')}`,
    tr: 'cut',
    kind: i === 0 ? 'focus' : 'type',
  }))
const one = (f, src, tr = 'cut', kind = 'swap') => ({ f, src, tr, kind })

/* ───────────── D1 · sign up ───────────── */
export const D1 = {
  start: SEG.d1[0],
  dur: SEG.d1[1] - SEG.d1[0],
  bg: 'bg_signup',
  intro: true, // unfolds out of the ring's hero card (match cut)
  shots: [
    one(0, 's0_campus'),
    one(64, 's1_empty', 'slide'),
    ...typ('s1_name', 5, 78, 3),
    ...typ('s1_email', 6, 108, 3),
    ...typ('s1_phone', 4, 142, 3),
    one(158, 's1_done', 'cut', 'blur'),
    one(188, 's2_empty', 'slide'),
    ...[1, 2, 3, 4, 5, 6].map((d, i) => ({ f: 202 + i * 4, src: `s2_d${d}`, tr: 'cut', kind: 'type' })),
  ],
  taps: [58, 78, 108, 142, 178, 198, 244],
  cursor: [
    [14, 330, 660], [36, 195, 424], [56, 195, 424], [74, 195, 385], [100, 195, 385], [106, 195, 472], [134, 195, 472],
    [140, 195, 558], [160, 195, 558], [176, 195, 743], [186, 195, 743], [196, 56, 240], [232, 56, 240], [240, 196, 310], [262, 196, 310],
  ],
  cam: [
    [28, 1.0, 195, 422], [44, 1.0, 195, 422], [54, 1.8, 195, 390], [64, 1.8, 195, 390], [72, 1.8, 195, 400], [96, 1.8, 195, 400],
    [106, 1.8, 195, 470], [130, 1.8, 195, 470], [140, 1.8, 195, 555], [160, 1.8, 195, 555], [172, 1.6, 195, 735], [184, 1.6, 195, 735],
    [190, 1.8, 195, 275], [252, 1.8, 195, 285],
  ],
  captions: [
    [8, 58, 'STEP 1 OF 4', 'Choose your campus'],
    [58, 178, 'STEP 1 OF 4', 'Enter your details'],
    [178, 258, 'STEP 1 OF 4', 'Verify your email'],
  ],
}

/* ───────────── D2 · delivery address + password ───────────── */
export const D2 = {
  start: SEG.d2[0],
  dur: SEG.d2[1] - SEG.d2[0],
  bg: 'bg_addr',
  shots: [
    one(0, 's3_empty'),
    one(32, 's3_area'),
    ...typ('s3_lodge', 4, 48, 4),
    ...typ('s3_room', 4, 80, 4),
    one(100, 's3_done', 'cut', 'blur'),
    one(130, 's4_empty', 'slide'),
    ...typ('s4_user', 3, 138, 3),
    ...typ('s4_pass', 4, 160, 3),
    ...typ('s4_pass2', 2, 186, 4),
    one(210, 's4_done', 'cut', 'tick'),
  ],
  taps: [30, 48, 80, 120, 138, 160, 186, 208, 228],
  cursor: [
    [8, 330, 600], [26, 254, 188], [34, 254, 188], [44, 198, 410], [74, 198, 410], [78, 198, 497], [100, 198, 497], [104, 198, 777], [126, 198, 777],
    [136, 195, 243], [150, 195, 243], [156, 195, 367], [176, 195, 367], [182, 195, 453], [198, 195, 453], [204, 88, 515], [210, 88, 515],
    [220, 195, 594], [240, 195, 594],
  ],
  cam: [
    [0, 1.0, 195, 422], [10, 1.0, 195, 422], [22, 1.6, 254, 220], [40, 1.6, 254, 220], [48, 1.8, 198, 420], [72, 1.8, 198, 420],
    [78, 1.8, 198, 505], [102, 1.8, 198, 505], [108, 1.5, 198, 735], [124, 1.5, 198, 735], [132, 1.7, 195, 265], [158, 1.7, 195, 265],
    [162, 1.7, 195, 385], [182, 1.7, 195, 385], [190, 1.6, 195, 480], [204, 1.6, 195, 500], [216, 1.6, 195, 540], [238, 1.6, 195, 540],
  ],
  captions: [
    [6, 42, 'STEP 2 OF 4', 'Pick your area'],
    [42, 122, 'STEP 2 OF 4', 'Add lodge and room'],
    [122, 238, 'STEP 2 OF 4', 'Create your password'],
  ],
}

/* ───────────── D3 · marketplace ───────────── */
export const D3 = {
  start: SEG.d3[0],
  dur: SEG.d3[1] - SEG.d3[0],
  bg: 'bg_shop',
  shots: [
    one(0, 'm_home0'),
    one(60, 'm_home1', 'scroll'),
    one(92, 'm_home2', 'scroll'),
    one(114, 'm_search0', 'slide'),
    ...[1, 2, 3, 4].map((d, i) => ({ f: 124 + i * 6, src: `m_search_t${d}`, tr: 'cut', kind: 'type' })),
    one(152, 'm_search_res', 'cut', 'tick'),
    one(176, 'm_prod0', 'slide'),
  ],
  taps: [110, 172],
  swipes: [48, 80], // finger drags (scroll) - for the sound
  cursor: [
    [30, 300, 520], [46, 200, 600], [58, 200, 380], [74, 200, 620], [90, 200, 380], [100, 312, 33], [112, 312, 33],
    [140, 250, 200], [168, 100, 475], [180, 100, 475], [200, 100, 475],
  ],
  cam: [
    [0, 1.0, 195, 422], [92, 1.0, 195, 422], [100, 1.7, 290, 120], [116, 1.7, 290, 120], [122, 1.8, 195, 110], [148, 1.8, 195, 110],
    [154, 1.0, 195, 422], [160, 1.5, 100, 440], [182, 1.5, 100, 440], [196, 1.0, 195, 422],
  ],
  captions: [
    [4, 56, 'ACCOUNT CREATED', 'Welcome to BataMart'],
    [56, 112, 'STEP 3 OF 4', 'Browse the marketplace'],
    [112, 150, 'STEP 3 OF 4', 'Search for anything'],
    [150, 208, 'STEP 3 OF 4', 'Open a product'],
  ],
}

/* ───────────── D4 · buy ───────────── */
export const D4 = {
  start: SEG.d4[0],
  dur: SEG.d4[1] - SEG.d4[0],
  bg: 'bg_buy',
  shots: [
    one(0, 'b_note0'),
    ...Array.from({ length: 10 }, (_, i) => ({ f: 26 + i * 3, src: `b_note${String(i + 1).padStart(2, '0')}`, tr: 'cut', kind: 'type' })),
    one(76, 'b_added', 'cut', 'swap'),
    one(104, 'b_cart', 'slide'),
    one(132, 'c_top', 'slide'),
    one(164, 'c_bottom', 'scroll'),
    one(186, 'c_ready', 'cut', 'tick'),
  ],
  taps: [22, 72, 128, 184, 210],
  swipes: [150],
  cursor: [
    [6, 300, 520], [18, 195, 330], [54, 195, 330], [66, 100, 497], [86, 100, 497], [98, 160, 560], [122, 195, 648], [134, 195, 648],
    [150, 330, 640], [168, 330, 420], [172, 58, 368], [190, 58, 368], [204, 195, 493], [222, 195, 493],
  ],
  cam: [
    [0, 1.7, 195, 350], [58, 1.7, 195, 350], [64, 1.7, 100, 480], [90, 1.7, 100, 480], [98, 1.0, 195, 422], [106, 1.5, 195, 600], [132, 1.5, 195, 600],
    [138, 1.5, 195, 300], [160, 1.5, 195, 300], [168, 1.0, 195, 422], [174, 1.7, 120, 420], [192, 1.7, 120, 420], [198, 1.8, 195, 480], [238, 1.8, 195, 480],
  ],
  captions: [
    [6, 60, 'STEP 4 OF 4', 'Note to the seller'],
    [60, 102, 'STEP 4 OF 4', 'Tap Add to cart'],
    [102, 130, 'STEP 4 OF 4', 'Review your cart'],
    [130, 184, 'STEP 4 OF 4', 'Confirm your address'],
    [184, 236, 'STEP 4 OF 4', 'Tap Pay securely'],
  ],
  pay: { x: 195, y: 493, w: 316, h: 56 }, // "Pay Securely" button in shot px
  spin: [212, 238], // spinner on the button
  morph: [238, 264], // phone card -> dark toast
  toastText: 266,
}

/* ───────────── sound events (absolute frames) ───────────── */
export function buildEvents() {
  const ev = []
  const add = (type, f, extra = {}) => ev.push({ type, f, ...extra })
  // scene cuts
  for (const k of ['blue', 'd1', 't2', 'd2', 't3', 'd3', 't4', 'd4', 'out']) add('cut', SEG[k][0])
  // opening
  add('zoomout', 0); add('typeword', 54); add('rise', 70); add('scroll', 108)
  // blue scene: word rolls, letter typing, zoom, ring
  for (const f of [180, 198, 212, 228]) add('roll', f)
  for (let i = 0; i < 4; i++) add('tick', 240 + Math.round(i * 1.5), { v: 0.6 })
  add('push', 252); add('pull', 282)
  for (let i = 0; i < 6; i++) add('pop', 283 + Math.round(i * 0.8))
  add('hover', 330); add('push', 340); add('click', 352)
  // demos
  for (const D of [D1, D2, D3, D4]) {
    for (const t of D.taps) add('click', D.start + t)
    for (const s of D.swipes || []) add('swipe', D.start + s)
    for (const s of D.shots) {
      if (s.kind === 'type') add('tick', D.start + s.f)
      else if (s.kind === 'focus') add('focus', D.start + s.f)
      else if (s.tr === 'slide' || s.tr === 'scroll') add('swipe', D.start + s.f - 2)
    }
    for (const c of D.captions) add('caption', D.start + c[0])
  }
  add('whooshIn', D1.start) // unfold out of the card
  // finale: spinner, morph, order placed
  add('spin', D4.start + D4.spin[0]); add('morph', D4.start + D4.morph[0]); add('success', D4.start + D4.toastText)
  // outro
  add('wordIn', SEG.out[0] + 1); add('wordIn', SEG.out[0] + 9); add('wordIn', SEG.out[0] + 17); add('logo', SEG.out[0] + 40); add('end', SEG.out[0] + 74)
  return ev.sort((a, b) => a.f - b.f)
}
