# BataMart promo (remake of `motion video.mp4`)

Final video: `out/batamart-promo.mp4` (1024x576, 30 fps, 20.77 s, original soundtrack).

Source: Remotion (`src/Promo.tsx`). Every keyframe is a frame number from the reference video,
see `../MOTION_BREAKDOWN.md`. Hard cuts: 152 / 368 / 524 / 555 / 573 / 584 / 596.

## Edit and re-render
```
npm install
npx remotion studio src/index.ts          # live preview
npx remotion render src/index.ts Promo out/batamart-promo.mp4
```
On this Windows machine antivirus locked Remotion's bundled ffmpeg, so the final file was made by
rendering frames (`--sequence --muted`) and encoding them with a normal ffmpeg plus the original audio:
```
ffmpeg -framerate 30 -i seqfull/element-%03d.png -i "../motion video.mp4" -map 0:v -map 1:a \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -shortest out/batamart-promo.mp4
```

## What was swapped
| Reference | BataMart |
|---|---|
| Pinterest "P" logo / wordmark | bag icon + BataMart wordmark (`public/img/bag*.png`, `wordmark*.png`, cut from `public/BATAMART - logo.png`) |
| red `#BE0C25` | BataMart blue `#1E90FF` |
| masonry of art | 20 curated photos (food, snacks, beauty, fashion, shoes, watches, electronics, events) |
| "Thousand of Inspirations / Illustration / Motion / Design" | "Thousands of Products / Food / Fashion / Deals" |
| "All You Need Is Here" | unchanged |
| ring of 6 pins, hover "Save" | ring of 6 category photos, hover "Add to cart" |
| "Create a board", "Board name", "Create" | "Checkout", "Note to seller", "Pay securely · ₦3,800" |
| toast "Saved to Character Illustration" | toast "Order placed / Funds safe in escrow" |
| "Pin Your Interest" + "With" + Pinterest | "Buy Safely" + "With" + BataMart |

## Photos
Stock photos come from Wikimedia Commons (`CREDITS.md`). Several are CC BY / CC BY-SA, which require
attribution if you publish the video. Swap them for your real vendor product photos when you can:
drop new files into `public/img/` using the same names (`q001.jpg`, ...).

## Notes
- The blurred checkout backdrop is a pre-baked image: `node scripts/make-page-blur.cjs` (needs `sharp`) regenerates `public/img/page-blur.png` if you change its photos.
- Windows Defender flagged Remotion's bundler binary (`esbuild.exe`) on this machine. Renders here used the pure-WebAssembly build (`esbuild@npm:esbuild-wasm`) instead; on a machine without that false positive, normal `npm install` works.
