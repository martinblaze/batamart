// Draws the BataMart event-ticket card used in the "Events" slot of the category ring.
// Run: node scripts/make-ticket.cjs   (needs `sharp`)
const sharp = require('sharp'); const path = require('path')
const out = path.join(__dirname, '..', 'public', 'img', 'qticket.jpg')
let bars = ''; let x = 0; const seed = [3,1,2,1,4,1,1,3,2,1,2,4,1,1,3,1,2,2,1,3,1,4,2,1,1,3,2,1,2,1]
for (const w of seed) { if (x > 150) break; bars += `<rect x="${x}" y="0" width="${w * 2.2}" height="70" fill="#0B3F7A"/>`; x += w * 2.2 + 3.4 }
const svg = `<svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5BB4FF"/><stop offset="1" stop-color="#1E90FF"/></linearGradient>
 <linearGradient id="tk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EAF4FF"/></linearGradient>
 <mask id="m"><rect width="700" height="360" rx="26" fill="#fff"/>
  <circle cx="500" cy="0" r="22" fill="#000"/><circle cx="500" cy="360" r="22" fill="#000"/></mask>
 <filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#06407a" flood-opacity=".35"/></filter>
</defs>
<rect width="800" height="800" fill="url(#bg)"/>
<g transform="translate(400 400) rotate(-9) translate(-350 -180)" filter="url(#sh)">
 <g mask="url(#m)">
  <rect width="700" height="360" fill="url(#tk)"/>
  <rect width="500" height="360" fill="#FFFFFF"/>
  <rect x="0" y="0" width="500" height="14" fill="#1E90FF"/>
  <text x="44" y="78" font-family="Arial" font-weight="700" font-size="26" fill="#1E90FF" letter-spacing="4">BATAMART EVENTS</text>
  <text x="44" y="160" font-family="Arial" font-weight="800" font-size="66" fill="#0B2E57">CAMPUS</text>
  <text x="44" y="236" font-family="Arial" font-weight="800" font-size="66" fill="#1E90FF">FEST NIGHT</text>
  <text x="44" y="296" font-family="Arial" font-weight="600" font-size="26" fill="#4B5D73">SAT 12 DEC  ·  6:00 PM</text>
  <text x="44" y="330" font-family="Arial" font-weight="500" font-size="22" fill="#7A8AA0">Main Auditorium</text>
  <line x1="500" y1="26" x2="500" y2="334" stroke="#9CC7F2" stroke-width="3" stroke-dasharray="9 9"/>
  <text x="600" y="108" text-anchor="middle" font-family="Arial" font-weight="800" font-size="30" fill="#0B2E57" letter-spacing="3">ADMIT</text>
  <text x="600" y="146" text-anchor="middle" font-family="Arial" font-weight="800" font-size="30" fill="#1E90FF" letter-spacing="3">ONE</text>
  <g transform="translate(524 190)">${bars}</g>
  <text x="600" y="300" text-anchor="middle" font-family="Arial" font-weight="600" font-size="18" fill="#4B5D73" letter-spacing="2">BM-0482-2026</text>
 </g>
</g></svg>`
sharp(Buffer.from(svg)).jpeg({ quality: 92 }).toFile(out).then(() => console.log('wrote', out))
