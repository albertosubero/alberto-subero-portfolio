// Genera en/index.html a partir de index.html. Se deriva en vez de mantenerse a
// mano para que las dos páginas no se desincronicen: lo único que cambia son las
// cadenas de SEO y los hreflang, todo lo demás (favicons, fuentes, script) se
// hereda del original.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(resolve(root, 'index.html'), 'utf8')

const TITLE = 'Alberto Subero — Senior Frontend Developer · Angular &amp; three.js'
const DESCRIPTION =
  'Alberto Subero, Senior Frontend Developer with 10+ years in Angular, TypeScript and RxJS. Scalable architectures, technical leadership and legacy modernisation for B2B and B2C companies.'
const IMAGE_ALT = 'Alberto Subero, Senior Frontend Developer specialised in Angular'

/** Reemplazo que falla ruidosamente: si el original cambia, el build avisa. */
function swap(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`build-en-page: no encuentro ${label} en index.html`)
  return html.replace(pattern, replacement)
}

let out = source

out = swap(out, /<html lang="es">/, '<html lang="en">', 'el atributo lang')
out = swap(out, /<title>[^<]*<\/title>/, `<title>${TITLE}</title>`, 'el title')

out = swap(
  out,
  /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
  `<meta name="description" content="${DESCRIPTION}" />`,
  'la description',
)
out = swap(
  out,
  /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/s,
  '<meta name="keywords" content="Alberto Subero, Senior Frontend Developer, Angular developer, Angular Signals, TypeScript, RxJS, NgRx, NestJS, Ionic, React, Vue, three.js, WebGL, remote frontend developer, frontend lead, portfolio, CV" />',
  'las keywords',
)

// Canónica y alternates apuntando al par /en/ <-> /
out = swap(
  out,
  /<link rel="canonical" href="[^"]*" \/>/,
  '<link rel="canonical" href="https://albertosubero.dev/en/" />',
  'la canónica',
)

// Open Graph y Twitter
out = swap(out, /<meta property="og:locale" content="[^"]*" \/>/, '<meta property="og:locale" content="en_US" />', 'og:locale')
out = swap(out, /<meta property="og:url" content="[^"]*" \/>/, '<meta property="og:url" content="https://albertosubero.dev/en/" />', 'og:url')
out = swap(out, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${TITLE}" />`, 'og:title')
out = swap(
  out,
  /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
  `<meta property="og:description" content="${DESCRIPTION}" />`,
  'og:description',
)
out = swap(out, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${IMAGE_ALT}" />`, 'og:image:alt')
out = swap(out, /<meta property="twitter:url" content="[^"]*" \/>/, '<meta property="twitter:url" content="https://albertosubero.dev/en/" />', 'twitter:url')
out = swap(out, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${TITLE}" />`, 'twitter:title')
out = swap(
  out,
  /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s,
  `<meta name="twitter:description" content="${DESCRIPTION}" />`,
  'twitter:description',
)
out = swap(out, /<meta name="twitter:image:alt" content="[^"]*" \/>/, `<meta name="twitter:image:alt" content="${IMAGE_ALT}" />`, 'twitter:image:alt')

// JSON-LD: ficha de persona y sitio en inglés
out = swap(
  out,
  /"url": "https:\/\/albertosubero\.dev\/",(\r?\n\s*)"image"/,
  '"url": "https://albertosubero.dev/en/",$1"image"',
  'url del JSON-LD',
)
out = swap(
  out,
  /"description": "Senior Frontend Developer con más de 10 años[^"]*",/,
  '"description": "Senior Frontend Developer with 10+ years specialising in Angular and its ecosystem: scalable architectures, technical leadership and legacy product modernisation.",',
  'la descripción del JSON-LD',
)
out = swap(out, /"inLanguage": "es",/, '"inLanguage": "en",', 'inLanguage')
out = swap(out, /"name": "Alberto Subero \| Senior Frontend Developer Angular",/, '"name": "Alberto Subero — Senior Frontend Developer",', 'el nombre del WebSite')

// noscript
out = swap(
  out,
  /        Alberto Subero — Senior Frontend Developer especializado en Angular\. Esta web necesita JavaScript\./,
  '        Alberto Subero — Senior Frontend Developer specialising in Angular. This site needs JavaScript.',
  'el noscript',
)
out = out.replace('>CV en PDF</a>', '>CV (PDF)</a>')

// x-default sigue apuntando al castellano; aquí la canónica es /en/
out = swap(
  out,
  /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/,
  '<link rel="alternate" hreflang="x-default" href="https://albertosubero.dev/" />',
  'el x-default',
)

const target = resolve(root, 'en/index.html')
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, out)

const spanishLeft = /especializado en Angular|Esta web necesita|más de 10 años/.test(out)
console.log(`en/index.html generado${spanishLeft ? ' — OJO: queda castellano sin traducir' : ''}`)
if (spanishLeft) process.exitCode = 1
