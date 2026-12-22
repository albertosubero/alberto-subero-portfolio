/**
 * Genera las páginas derivadas a partir de index.html.
 *
 * El castellano de la portada es la fuente; de ahí salen la versión inglesa y
 * las dos del CV. Cada una es una página real con su título, su descripción,
 * su canónica y sus alternancias de idioma, de modo que un buscador encuentra
 * cuatro direcciones distintas en vez de una sola con fragmentos.
 *
 * Los reemplazos fallan a gritos: si index.html cambia y un patrón deja de
 * encontrarse, el build se detiene en lugar de publicar una página a medias.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(resolve(root, 'index.html'), 'utf8')
const SITE = 'https://albertosubero.dev'

function swap(html, pattern, replacement, label, page) {
  if (!pattern.test(html)) throw new Error(`build-pages (${page}): no encuentro ${label} en index.html`)
  return html.replace(pattern, replacement)
}

/** Las cuatro direcciones. La portada en castellano es la fuente, no se toca. */
const PAGES = [
  {
    file: 'en/index.html',
    lang: 'en',
    url: `${SITE}/en/`,
    alternates: { es: `${SITE}/`, en: `${SITE}/en/`, xDefault: `${SITE}/` },
    title: 'Alberto Subero — Senior Frontend Developer · Angular &amp; TypeScript',
    description:
      'Alberto Subero, Senior Frontend Developer with 10+ years in Angular, TypeScript and RxJS. Scalable architectures, technical leadership and legacy modernisation for B2B and B2C companies.',
    keywords:
      'Alberto Subero, Senior Frontend Developer, Angular developer, Angular Signals, TypeScript, RxJS, NgRx, NestJS, Ionic, React, Vue, remote frontend developer, frontend lead, portfolio, CV',
    imageAlt: 'Alberto Subero, Senior Frontend Developer specialised in Angular',
    locale: 'en_US',
    jsonLdDescription:
      'Senior Frontend Developer with 10+ years specialising in Angular and its ecosystem: scalable architectures, technical leadership and legacy product modernisation.',
    siteName: 'Alberto Subero — Senior Frontend Developer',
    noscript:
      'Alberto Subero — Senior Frontend Developer specialising in Angular. This site needs JavaScript.',
    pdfLabel: 'CV (PDF)',
  },
  {
    file: 'cv/index.html',
    lang: 'es',
    url: `${SITE}/cv/`,
    alternates: { es: `${SITE}/cv/`, en: `${SITE}/en/cv/`, xDefault: `${SITE}/cv/` },
    title: 'CV de Alberto Subero | Senior Frontend Developer Angular',
    description:
      'Currículum completo de Alberto Subero: más de 10 años como Senior Frontend Developer en Angular, siete empresas, proyectos en producción, stack técnico y formación.',
    keywords:
      'CV Alberto Subero, currículum Senior Frontend Developer, experiencia Angular, desarrollador frontend remoto, frontend lead, TypeScript, RxJS, NestJS, portafolio',
    imageAlt: 'Alberto Subero, Senior Frontend Developer especializado en Angular',
    locale: 'es_ES',
    jsonLdDescription:
      'Currículum de Alberto Subero, Senior Frontend Developer con más de 10 años de experiencia en Angular: experiencia, proyectos, tecnologías y formación.',
    siteName: 'CV de Alberto Subero',
    type: 'profile',
  },
  {
    file: 'en/cv/index.html',
    lang: 'en',
    url: `${SITE}/en/cv/`,
    alternates: { es: `${SITE}/cv/`, en: `${SITE}/en/cv/`, xDefault: `${SITE}/cv/` },
    title: "Alberto Subero's CV | Senior Frontend Developer Angular",
    description:
      'Full CV of Alberto Subero: 10+ years as a Senior Frontend Developer in Angular, seven companies, shipped products, technical stack and education.',
    keywords:
      'Alberto Subero CV, Senior Frontend Developer resume, Angular experience, remote frontend developer, frontend lead, TypeScript, RxJS, NestJS, portfolio',
    imageAlt: 'Alberto Subero, Senior Frontend Developer specialised in Angular',
    locale: 'en_US',
    jsonLdDescription:
      "Alberto Subero's CV: Senior Frontend Developer with 10+ years in Angular — experience, projects, technologies and education.",
    siteName: "Alberto Subero's CV",
    type: 'profile',
    noscript: 'Alberto Subero — Senior Frontend Developer specialising in Angular. This site needs JavaScript.',
    pdfLabel: 'CV (PDF)',
  },
]

function build(page) {
  let out = source
  const S = (pattern, replacement, label) => {
    out = swap(out, pattern, replacement, label, page.file)
  }

  if (page.lang === 'en') S(/<html lang="es">/, '<html lang="en">', 'el atributo lang')
  S(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`, 'el title')
  S(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
    `<meta name="description" content="${page.description}" />`,
    'la description',
  )
  S(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/s,
    `<meta name="keywords" content="${page.keywords}" />`,
    'las keywords',
  )

  S(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${page.url}" />`, 'la canónica')
  S(
    /<link rel="alternate" hreflang="es" href="[^"]*" \/>/,
    `<link rel="alternate" hreflang="es" href="${page.alternates.es}" />`,
    'el alternate es',
  )
  S(
    /<link rel="alternate" hreflang="en" href="[^"]*" \/>/,
    `<link rel="alternate" hreflang="en" href="${page.alternates.en}" />`,
    'el alternate en',
  )
  S(
    /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/,
    `<link rel="alternate" hreflang="x-default" href="${page.alternates.xDefault}" />`,
    'el x-default',
  )

  S(/<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${page.locale}" />`, 'og:locale')
  if (page.type) {
    S(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${page.type}" />`, 'og:type')
  }
  S(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${page.url}" />`, 'og:url')
  S(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${page.title}" />`, 'og:title')
  S(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
    `<meta property="og:description" content="${page.description}" />`,
    'og:description',
  )
  S(
    /<meta property="og:image:alt" content="[^"]*" \/>/,
    `<meta property="og:image:alt" content="${page.imageAlt}" />`,
    'og:image:alt',
  )
  S(/<meta property="twitter:url" content="[^"]*" \/>/, `<meta property="twitter:url" content="${page.url}" />`, 'twitter:url')
  S(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${page.title}" />`, 'twitter:title')
  S(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s,
    `<meta name="twitter:description" content="${page.description}" />`,
    'twitter:description',
  )
  S(
    /<meta name="twitter:image:alt" content="[^"]*" \/>/,
    `<meta name="twitter:image:alt" content="${page.imageAlt}" />`,
    'twitter:image:alt',
  )

  S(/"url": "https:\/\/albertosubero\.dev\/",(\r?\n\s*)"image"/, `"url": "${page.url}",$1"image"`, 'url del JSON-LD')
  S(
    /"description": "Senior Frontend Developer con más de 10 años[^"]*",/,
    `"description": "${page.jsonLdDescription}",`,
    'la descripción del JSON-LD',
  )
  if (page.lang === 'en') S(/"inLanguage": "es",/, '"inLanguage": "en",', 'inLanguage')
  S(
    /"name": "Alberto Subero \| Senior Frontend Developer Angular",/,
    `"name": "${page.siteName}",`,
    'el nombre del WebSite',
  )

  if (page.noscript) {
    S(
      /        Alberto Subero — Senior Frontend Developer especializado en Angular\. Esta web necesita JavaScript\./,
      `        ${page.noscript}`,
      'el noscript',
    )
  }
  if (page.pdfLabel) out = out.replace('>CV en PDF</a>', `>${page.pdfLabel}</a>`)

  // La pantalla de carga que va en el propio HTML
  if (page.lang === 'en') {
    S(/>Cargando la escena</, '>Loading the scene<', 'el texto de la pantalla de carga')
  }

  const target = resolve(root, page.file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, out)

  // Red de seguridad: en las páginas en inglés no debe quedar castellano.
  const leftovers = page.lang === 'en' && /especializado en Angular|Esta web necesita|más de 10 años de experiencia/.test(out)
  console.log(`${page.file} generado${leftovers ? ' — OJO: queda castellano sin traducir' : ''}`)
  if (leftovers) process.exitCode = 1
}

for (const page of PAGES) build(page)

/**
 * El sitemap se genera aquí para que no se quede atrás: las cuatro páginas y
 * la fecha del día. Antes era un archivo a mano con un lastmod congelado.
 */
const URLS = [
  { loc: `${SITE}/`, pair: [`${SITE}/`, `${SITE}/en/`], xDefault: `${SITE}/`, priority: '1.0' },
  { loc: `${SITE}/en/`, pair: [`${SITE}/`, `${SITE}/en/`], xDefault: `${SITE}/`, priority: '1.0' },
  { loc: `${SITE}/cv/`, pair: [`${SITE}/cv/`, `${SITE}/en/cv/`], xDefault: `${SITE}/cv/`, priority: '0.9' },
  { loc: `${SITE}/en/cv/`, pair: [`${SITE}/cv/`, `${SITE}/en/cv/`], xDefault: `${SITE}/cv/`, priority: '0.9' },
]

const today = new Date().toISOString().slice(0, 10)
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset',
  '  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '  xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...URLS.map((u) =>
    [
      '  <url>',
      `    <loc>${u.loc}</loc>`,
      `    <xhtml:link rel="alternate" hreflang="es" href="${u.pair[0]}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${u.pair[1]}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${u.xDefault}" />`,
      `    <lastmod>${today}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      `    <priority>${u.priority}</priority>`,
      '  </url>',
    ].join('\n'),
  ),
  '</urlset>',
  '',
].join('\n')

writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap)
console.log(`sitemap.xml generado con ${URLS.length} direcciones`)
