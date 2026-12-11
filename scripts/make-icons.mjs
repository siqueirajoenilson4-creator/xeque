// Gera os ícones do app (só precisa rodar de novo se o desenho mudar):
//   node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const out = new URL('../public/icons/', import.meta.url)

// Rei sobre casas de tabuleiro. "scale" menor = margem para o recorte do Android.
const art = (scale, radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <clipPath id="c"><rect width="512" height="512" rx="${radius}"/></clipPath>
  <g clip-path="url(#c)">
    <rect width="512" height="512" fill="#1c242e"/>
    <path d="M0 0h256v256H0zM256 256h256v256H256z" fill="#27313d"/>
    <g transform="translate(256 256) scale(${scale}) translate(-256 -256)" fill="#eab54d">
      <path d="M236 66h40v34h34v38h-34v40h-40v-40h-34v-38h34z"/>
      <path d="M256 186c-34 0-52 24-52 52 0 14 4 26 10 38-20-30-50-44-80-40-44 6-68 46-54 88 10 30 40 54 66 78l12 24h196l12-24c26-24 56-48 66-78 14-42-10-82-54-88-30-4-60 10-80 40 6-12 10-24 10-38 0-28-18-52-52-52z"/>
      <rect x="146" y="424" width="220" height="34" rx="12"/>
    </g>
  </g>
</svg>`

const files = [
  ['icon-192.png', 192, art(0.92, 112)],
  ['icon-512.png', 512, art(0.92, 112)],
  ['icon-maskable-512.png', 512, art(0.7, 0)],
  ['apple-touch-icon.png', 180, art(0.84, 0)],
]

writeFileSync(new URL('icon.svg', out), art(0.92, 112))
const browser = await chromium.launch({ channel: 'chrome' })
for (const [name, size, svg] of files) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`)
  await page.screenshot({ path: new URL(name, out).pathname.replace(/^\/(\w:)/, '$1').replaceAll('%20', ' '), omitBackground: true })
  await page.close()
}
await browser.close()
