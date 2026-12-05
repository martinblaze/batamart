// Pre-bakes the blurred "marketplace page" backdrop used behind the checkout modal.
// Run:  node scripts/make-page-blur.cjs   (needs `sharp`)
const sharp = require('sharp')
const path = require('path')
const img = (n) => path.join(__dirname, '..', 'public', 'img', n + '.jpg')
const out = path.join(__dirname, '..', 'public', 'img', 'page-blur.png')
const W = 1104, H = 656, BLUE = '#1E90FF'
const round = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="#fff"/></svg>`)
const rect = (w, h, r, fill) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}"/></svg>`)
async function photo(id, w, h, r, opacity = 1) {
  const buf = await sharp(img(id)).resize(w, h, { fit: 'cover' }).composite([{ input: round(w, h, r), blend: 'dest-in' }]).png().toBuffer()
  return opacity < 1 ? sharp(buf).ensureAlpha(opacity).png().toBuffer() : buf
}
;(async () => {
  const L = []
  const add = (input, left, top) => L.push({ input, left, top })
  add(await rect(270, 470, 18, '#F3F0EA'), 30, 70); add(await photo('q001', 270, 470, 18), 30, 70)
  add(await rect(470, 500, 12, '#F4F4F4'), 330, 60)
  add(await rect(76, 34, 17, BLUE), 702, 88)
  for (let i = 0; i < 5; i++) add(await rect(300 - i * 30, 12, 6, '#C9C9C9'), 356, 150 + i * 44)
  add(await rect(410, 40, 10, '#DCDCDC'), 356, 390)
  add(await rect(160, 250, 12, '#0E0E0E'), 830, 60); add(await photo('m005', 160, 250, 12, 0.9), 830, 60)
  add(await rect(160, 220, 12, '#D8D2C8'), 830, 330); add(await photo('m066', 160, 220, 12), 830, 330)
  for (const [i, id] of ['m075', 'm079', 'm099', 'm019'].entries()) add(await photo(id, 175, 60, 10), 20 + i * 190, 545)
  const base = await sharp({ create: { width: W, height: H, channels: 4, background: '#E8E8E8' } }).composite(L).png().toBuffer()
  await sharp(base).blur(9).composite([{ input: await rect(W, H, 0, 'rgba(235,235,235,0.35)'), blend: 'over' }]).png().toFile(out)
  console.log('wrote', out)
})()
