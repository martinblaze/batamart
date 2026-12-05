# Motion breakdown — `motion video.mp4`

Source: 1024×576, 30 fps, 623 frames, 20.77 s, H.264 + AAC audio (audio not analysed).
Frames: `frames_30fps/frame_0001.jpg` … `frame_0623.jpg`.
**Numbering: frame N below = 0-based index = file `frame_(N+1).jpg`. Time = N / 30.**

This is a Pinterest promo ("Thousand of Inspirations … Pin Your Interest"). It is a
kinetic-typography + UI-demo piece in 8 scenes. Everything is flat 2D: no 3D, no
parallax depth, no camera shake. "Camera" moves are 2D scale/translate of a layer.

Palette: brand red ≈ `#BE0C25` · off-white bg ≈ `#F7F7F7` (opening) / `#FDFDFD` (end) ·
white · dark toast ≈ `#232323`. Typeface: geometric grotesque (DM Sans / Pinterest Sans
look-alike), bold/semibold, tight tracking.

Cuts are HARD cuts (no dissolve) at: **152, 368, 524, 555, 573, 584, 596**.
Everything else is continuous motion inside a scene.

---

## Scene 1 — Logo zoom-out + wordmark + masonry (f0 → f151, 0.00–5.03 s)
Background off-white with a *very faint* ghost of a masonry grid (barely visible, ~2% opacity).

| Frames | What happens |
|---|---|
| 0 | Logo is HUGE — a crop of the "P" glyph fills the frame (≈ 5–6× final size), slightly rotated. |
| 1–8 | Scale-down with strong **ease-out (expo-like)**. Circle diameter (at 1024 px) ≈ 380 → 250 → 176 → 132 → 104 → 84 → 68 → 56. Rotates ~−25° → 0° and is upright by f3–4 (rotation lands *before* scale finishes). |
| 8–34 | Logo keeps drifting smaller→slightly larger ("settle/breathe"): ≈ 44 px → 38 px (min ~f12) → 50 px (f34). Slow ease-in-out, no bounce. Held dead-centre. |
| ~54–66 | **Wordmark reveal.** "Pinterest" types/wipes in left→right, each letter fading from the right edge (soft mask, letters partially transparent at the leading edge). While it grows, the lockup (logo + text) **re-centres** — logo slides left as text widens. Finished by ~f66. |
| ~72–84 | Lockup holds, then **moves up** from centre (y≈50%) to ≈ y 10% (f78→f108), ease-out. |
| 78–108 | **Masonry cards enter** under the lockup. 4 columns, rounded-corner (~12 px) image cards of varied heights. Each card: fade 0→100% + short upward slide (~20–40 px), **staggered**, order: right column first → left (col4, col3, col2, col1), then rows below. Cards are semi-transparent while arriving, opaque by ~6 frames. |
| 108–151 | Whole masonry **scrolls up continuously** (ease-out, decelerating), pushing the lockup off the top. New cards keep fading in at the bottom edge (staggered, same fade+rise). Scroll is a single layer translate, ≈ 230 px at 1024 in the first 20 frames then slows. Frames 144–151 are almost still. |
| 152 | HARD CUT to red. |

## Scene 2 — "Thousand of [word]" rolling-word headline (f152 → f~258, 5.07–8.6 s)
Red full-bleed. Centre line: white text "Thousand of" + a **white rounded-rect highlight box** with the rotating word in **red** text inside the box.

- f152–~180: hold on "Inspirations" (box ≈ 115 px wide at 1024 scale ×… box hugs the word with ~3 px padding).
- **Word swap = vertical roll** (slot-machine / odometer): old word slides up and out, new word slides in from below, masked by the box (the box clips overflow). Box width **animates** to fit the new word (visible: f186 box narrower for "Illustration", f204 even narrower for "Motion").
  - ~f180–190 Inspirations → Illustration (swap lasts ~6–8 frames; mid-frame shows two words stacked, clipped).
  - ~f198–206 Illustration → Motion.
  - ~f212–220 Motion → Design (box widens slightly).
  - ~f228–240 Design → "All You Need".
- Because the box width changes, the **whole line stays horizontally centred** (left text "Thousand of" slides left/right to compensate each swap).
- Each word holds ≈ 10–14 frames (~0.4 s). Roll easing: quick ease-in-out, small overshoot not visible.

## Scene 3 — "All You Need Is Here" + zoom-in (f~240 → f~288, 8.0–9.6 s)
- f~234–240: "Thousand of" **fades out** (opacity 100→0 over ~6 frames) while "All You Need" box is alone.
- f240–252: "Is Here" appears right of the box, **letter by letter** with *wide tracking that tightens* as each letter lands (letters start spaced out and low-opacity: "H e r e" → "Here").
- f252–264: **Big camera push-in**: the whole line scales up ≈ 3–4× (box edge goes off-frame left; "All You Need" cropped to "l You Need" → "u Need"). Ease-in then ease-out.
- f264–280: the box (still white) **cross-fades / dissolves into the red background** while "Is Here" stays; line is huge, centred right.
- f~282: scale returns down (pull-back) to normal size as the cards pop in.

## Scene 4 — Floating cards + cursor (f~288 → f367, 9.6–12.2 s)
- f~288: **6 rounded white-bordered thumbnails** pop in around "Is Here" in a loose ring (3 left/right pairs top / mid / bottom): bunny-mascot, hat-character, orange sticker, TOKYO poster, purple-card illustration, Graphic-Design poster. Pop-in = scale 0→1 + fade, staggered ~1–2 frames.
- f288–330: cards **float continuously** — each drifts ±8–15 px (slow sine-ish, desynchronised), slight rotation. Whole ring slowly **drifts downward / rises** (cards cycle position).
- f~318: **mouse cursor** (white arrow with soft shadow) enters from bottom-right, travels in a curve to the top-right card (hat-character), f324–342.
- f~330–342: hover state on that card — the card gets a dark gradient overlay and a red **"Save"** button + "…" menu appears in its top corners.
- f342–360: the hovered card **scales up** (≈ 1 → ~2.2×) and becomes the focus: the other 5 cards and "Is Here" are pushed/slide left & out of frame (Here → ere → gone), card ends centre-right.
- f361–367: card continues enlarging toward the viewer (camera push *into* the card).
- 368: HARD CUT.

## Scene 5 — Pin page + "Create a board" modal (f368 → f~523, 12.27–17.4 s)
Content: blurred Pinterest pin-detail page (pin image left, comments right, masonry on right edge). Page is **Gaussian-blurred and slightly dimmed** the whole scene (blur ≈ 8–10 px) with a slight zoom.

| Frames | What happens |
|---|---|
| 368–378 | Page fades in; **modal** fades + scales up from ≈ 90% → 100% (white card, 12 px radius, soft big shadow). Title "Create a board" + ✕ top-right, pin thumbnail centred, input labelled "Board name", red "Create" button. Button starts **disabled/pale pink**. |
| 378–420 | **Typing**: "C" → "Chara" → "Character" → "Character Ill" → "Illust" → "Illustrati" → "Character Illustration". ~2–3 chars/frame-pair, constant caret. When field has text the button turns solid red (≈ f384). Modal layout **shifts a few px** as the label floats above the input (label → small at top of field at f384). |
| ~390–414 | Cursor (dark) enters from bottom-right, travels to the "Create" button. |
| ~426 | **Press**: button darkens (`#BE0C25` → ~`#9E0A1E`), tiny scale-down (≈ 0.98). |
| 432–458 | Label "Create" fades out → **spinner** (thin arc ¾ ring, white, rotating ~1 rev / 12 frames) replaces it. Cursor is parked just below the button (slides slightly down-left). |
| 459–470 | **Modal → toast morph.** Modal collapses: its white fill turns dark-grey, shrinks to a smaller rounded rect that slides down (y≈75% → 20%), contents (input, button) fade out; only the pin thumbnail remains; a ghost of "Create a board" lingers top. Scale ease-in-out, ~12 frames. |
| 470–500 | Toast text **reveals**: "Saved to" then **"Character Illustration"** fades in left→right (each letter blurs in), thumbnail left. Toast is dark `#232323`, 16 px radius, white text (first line regular, second bold). |
| 486–523 | Slow **camera push-in / pan**: background scales up and slides left while toast stays roughly fixed (toast drifts ~15 px left, y bobs ~3 px). |
| 524 | HARD CUT. |

## Scene 6 — "Pin Your Interest" (f524 → f554, 17.47–18.5 s)
White bg. Single line, **red text**. Words arrive **one at a time, blurred → sharp**, each with a small downward settle (~6 px): "Pin" (f~528) → "Your" (f~534, offset 8 px lower, blurred) → "Interest" (f~540). Line shifts left to re-centre as each word lands. After f~543 the line holds with a very slow downward drift (~1 px / 2 frames). Hard cut at 555.

## Scene 7 — "With" (f555 → f572, 18.5–19.1 s)
Red bg, **giant white "With"** (≈ 150 px cap height, ~75% of frame width). Slight **drift** — starts high (y ≈ 40%) and slowly slides down/settles to centre with a faint scale-up (≈ 1.0 → 1.06). A few near-invisible dark specks above the word (compression noise). Hard cut at 573.

## Scene 8 — Logo sting & end card (f573 → f622, 19.1–20.77 s)
| Frames | What happens |
|---|---|
| 573–583 | White bg. **Big circular "P" logo**, centred (≈ 300 px at 1024), almost static; tiny scale pulse. |
| 584–595 | HARD CUT to red. **Large white "Pinterest" wordmark** (≈ 80% frame width) centred, almost static (tiny drift). |
| 596–622 | HARD CUT to white. Final lockup: **small red logo + "Pinterest"** centred, ≈ 115 px wide. **Totally static for the last ~27 frames.** |

---

## Global motion rules (reuse these for Batamart)
1. **Easing:** nearly everything is ease-out (expo/quart) — fast start, long soft landing. Rolls and morphs use ease-in-out. No spring/bounce anywhere. Suggested: `cubic-bezier(0.16, 1, 0.3, 1)` for entrances, `cubic-bezier(0.65, 0, 0.35, 1)` for rolls/morphs.
2. **Timing grid:** everything snaps to ≈ 6-frame (0.2 s) units; word holds ≈ 12 f (0.4 s); stagger between siblings ≈ 1–2 f.
3. **Entrances** = opacity + 20–40 px rise, staggered. **Exits** = quicker fade, no slide.
4. **Text reveals** = per-letter/per-word blur-in; wide tracking tightening to normal.
5. **"Camera"** = scale (up to 4×) + translate of one layer; always followed by a hard cut or a dissolve of the box into the bg.
6. **Hard cuts** hide scene changes; contrast flips white ↔ red on almost every cut.
7. **UI-demo section**: blurred real UI as backdrop, cursor with soft shadow, hover → button appear, press → darker + 0.98 scale, disabled → enabled button colour, spinner, modal collapses into a toast.

## Caveats / what is approximate
- Sizes, easing and timings were read from thumbnail contact sheets (512 px wide) at every frame around cuts and every 2nd–6th frame elsewhere — good for choreography, not sub-pixel exact. For exact curves, measure the specific element on the full-res frame.
- I have not analysed the audio track (451 AAC frames). Cuts/hits are likely beat-synced; tell me if you want beat timestamps.
- Exact font could not be identified from raster frames.
