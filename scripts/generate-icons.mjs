import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const icon = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="70" y1="34" x2="455" y2="485" gradientUnits="userSpaceOnUse">
      <stop stop-color="#22D7C1"/>
      <stop offset=".46" stop-color="#3388F6"/>
      <stop offset="1" stop-color="#765CF5"/>
    </linearGradient>
    <radialGradient id="shine" cx="0" cy="0" r="1" gradientTransform="translate(112 70) rotate(43) scale(360)">
      <stop stop-color="white" stop-opacity=".42"/>
      <stop offset=".56" stop-color="white" stop-opacity=".08"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="edge" x1="102" y1="416" x2="402" y2="484" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1559D8" stop-opacity="0"/>
      <stop offset="1" stop-color="#4327B8" stop-opacity=".34"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect width="512" height="512" fill="url(#shine)"/>
  <rect width="512" height="512" fill="url(#edge)"/>
  <path d="M145 158h202M145 256h123M145 354h72" stroke="white" stroke-width="34" stroke-linecap="round"/>
  <path d="m267 352 41 41 69-91" fill="none" stroke="white" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`)

const maskable = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="54" y1="20" x2="468" y2="500" gradientUnits="userSpaceOnUse">
      <stop stop-color="#22D7C1"/>
      <stop offset=".46" stop-color="#3388F6"/>
      <stop offset="1" stop-color="#765CF5"/>
    </linearGradient>
    <radialGradient id="shine" cx="0" cy="0" r="1" gradientTransform="translate(108 58) rotate(43) scale(360)">
      <stop stop-color="white" stop-opacity=".38"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect width="512" height="512" fill="url(#shine)"/>
  <path d="M170 184h172M170 256h101M170 328h58" stroke="white" stroke-width="29" stroke-linecap="round"/>
  <path d="m272 326 34 34 57-75" fill="none" stroke="white" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`)

// Leave the tiles opaque and edge-to-edge for OS masking. Only the tab
// icon gets built-in corners and heavier strokes for very small sizes.
function blackGoldIcon(kind) {
  const tiny = kind === 'favicon'
  const scale = kind === 'maskable' ? 0.83 : tiny ? 1.13 : 1
  const mark = tiny
    ? 'M143 149h209M143 249h127M143 349h49M275 347l38 38 70-95'
    : 'M143 149h209M143 249h127M143 349h69M264 347l43 42 76-99'
  const weight = tiny ? 47 : 38
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="onyx" x1="88" y1="5" x2="418" y2="520" gradientUnits="userSpaceOnUse">
      <stop stop-color="#302f2d"/>
      <stop offset=".45" stop-color="#151515"/>
      <stop offset=".75" stop-color="#080809"/>
      <stop offset="1" stop-color="#201e1b"/>
    </linearGradient>
    <radialGradient id="halo" cx=".13" cy="0" r=".76">
      <stop stop-color="#fff0cc" stop-opacity=".17"/>
      <stop offset=".52" stop-color="#d7ae65" stop-opacity=".032"/>
      <stop offset="1" stop-color="#d7ae65" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="112" y1="122" x2="402" y2="393" gradientUnits="userSpaceOnUse">
      <stop stop-color="#e9b964"/>
      <stop offset=".24" stop-color="#fff1bf"/>
      <stop offset=".43" stop-color="#f4cf84"/>
      <stop offset=".60" stop-color="#d49a43"/>
      <stop offset=".83" stop-color="#ffe6a5"/>
      <stop offset="1" stop-color="#d9a157"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${tiny ? 116 : 0}" fill="url(#onyx)"/>
  <rect width="512" height="512" rx="${tiny ? 116 : 0}" fill="url(#halo)"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"
     transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path d="${mark}" stroke="#000" stroke-opacity=".38" stroke-width="${weight + 4}" transform="translate(0 5)"/>
    <path d="${mark}" stroke="#875c27" stroke-width="${weight}" transform="translate(0 3)"/>
    <path d="${mark}" stroke="#fff3c5" stroke-width="${weight}" transform="translate(0 -1.5)"/>
    <path d="${mark}" stroke="url(#gold)" stroke-width="${weight}"/>
  </g>
</svg>`
}

const blackGold = Buffer.from(blackGoldIcon('standard'))
const blackGoldMaskable = Buffer.from(blackGoldIcon('maskable'))

const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
await mkdir(publicDir, { recursive: true })
await Promise.all([
  writeFile(resolve(publicDir, 'favicon-gold.svg'), blackGoldIcon('favicon')),
  sharp(blackGold).resize(180, 180).removeAlpha().png().toFile(resolve(publicDir, 'apple-touch-icon-gold-v1.png')),
  sharp(blackGold).resize(192, 192).removeAlpha().png().toFile(resolve(publicDir, 'pwa-192x192-gold-v1.png')),
  sharp(blackGold).resize(512, 512).removeAlpha().png().toFile(resolve(publicDir, 'pwa-512x512-gold-v1.png')),
  sharp(blackGoldMaskable).resize(512, 512).removeAlpha().png().toFile(resolve(publicDir, 'pwa-maskable-512x512-gold-v1.png')),
  sharp(icon).resize(192, 192).png().toFile(resolve(publicDir, 'pwa-192x192-v2.png')),
  sharp(icon).resize(512, 512).png().toFile(resolve(publicDir, 'pwa-512x512-v2.png')),
  sharp(icon).resize(180, 180).png().toFile(resolve(publicDir, 'apple-touch-icon-v2.png')),
  sharp(maskable).resize(512, 512).png().toFile(resolve(publicDir, 'pwa-maskable-512x512-v2.png'))
])
