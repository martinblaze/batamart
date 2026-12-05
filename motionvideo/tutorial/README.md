# BataMart "How to get started" tutorial video

Final video: `out/batamart-tutorial.mp4` (1920x1080, 30 fps, ~52 s, with music + sound effects).

Same motion language as `../motion video.mp4` / `../remake` (expo ease-outs, push-in camera, pop-in cards,
blur-in text, rolling words, modal -> toast morph, hard cuts that flip white <-> blue), but every screen is a
**real capture of www.batamart.com** (mobile layout, 390x844 @3x).

## Story (frames @30 fps)
| Frames | Scene |
|---|---|
| 0-151 | Bag logo zooms out, lockup types in, masonry of **real vendor products** scrolls |
| 152-367 | "Campus shopping is [Easy/Safe/Fast/Smooth/4 Simple Steps] Away", zoom, ring of real screens, cursor clicks "Sign up" |
| 368-627 | Step 1: the hero card unfolds into the real signup (campus, name/email/phone typed, 6-digit code) |
| 628-889 | Step 2: delivery address (area, lodge, room) + username/password |
| 890-1119 | Step 3: marketplace, scroll, real search for "face cap", open the product |
| 1120-1431 | Step 4: note to seller, Add to cart, cart, checkout (address check), Pay securely, order-placed toast |
| 1432-1561 | "Buy Safely / With / BataMart" logo sting and end card |

## Files
- `src/timeline.js` - single source of truth for timing (shots, cursor paths, camera, captions, taps, sound events)
- `src/Promo.tsx` - the composition (reference components: Scene1, BlueScene ring, PhoneDemo, TitleCard, outro)
- `scripts/sound.mjs` - synthesises music (120 BPM, 1 beat = 15 frames) + SFX from `timeline.js` -> `out/tutorial-audio.wav`
- `scripts/make-backdrops.cjs` - pre-blurred chapter backdrops from the real screenshots
- `public/shots/` - the real screenshots; `public/img/` - logo, real product photos (`rNNN.jpg`), backdrops

## Re-render
```
npm install
node scripts/sound.mjs
npx remotion render src/index.ts Tutorial seq --sequence --muted --image-format=png --scale=1.875
ffmpeg -framerate 30 -i seq/element-%04d.png -i out/tutorial-audio.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest out/batamart-tutorial.mp4
```

## Privacy / data notes
- Screens were captured with a logged-in account; the delivery name, phone, email and lodge are **replaced with demo values**
  (Chioma Okafor, 08012345678, Goshen Lodge) in the DOM before each screenshot. The signup screens use demo data and were never submitted.
- Product photos, vendor names ("David Nnadozie") and prices are real listings from the live marketplace.
