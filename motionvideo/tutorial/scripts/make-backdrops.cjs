// Pre-blurred full-bleed backdrops (1024x576) built from the real screenshots, one per chapter.
// Run: node scripts/make-backdrops.cjs   (needs `sharp`)
const sharp = require('sharp'); const path = require('path')
const shots = path.join(__dirname, '..', 'public', 'shots'), out = path.join(__dirname, '..', 'public', 'img')
const jobs = [['bg_signup', 's1_done', 260], ['bg_addr', 's3_done', 380], ['bg_shop', 'm_home0', 420], ['bg_buy', 'c_top', 330]]
;(async () => {
  for (const [name, src, y] of jobs) {
    // scale the phone screen to the frame width, crop a 16:9 band, then blur + soften with white
    const big = await sharp(path.join(shots, src + '.jpg')).resize(1170, 2532).toBuffer()
    const crop = await sharp(big).extract({ left: 0, top: Math.min(y * 3, 2532 - 658), width: 1170, height: 658 }).resize(1024, 576).blur(22).toBuffer()
    await sharp(crop).composite([{ input: Buffer.from('<svg width="1024" height="576"><rect width="1024" height="576" fill="#F4F4F4" fill-opacity="0.14"/></svg>'), blend: 'over' }]).jpeg({ quality: 90 }).toFile(path.join(out, name + '.jpg'))
    console.log('wrote', name)
  }
})()
