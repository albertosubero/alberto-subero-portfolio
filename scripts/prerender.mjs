/**
 * Mete el HTML ya dibujado dentro de cada página publicada.
 *
 * Se ejecuta después del build normal y del de prerenderizado: lee cada
 * index.html de docs/, pide su contenido a React y lo deja escrito entre las
 * etiquetas de #root. Falla a gritos si algo no encaja, para no publicar una
 * página vacía sin enterarse.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// En Windows una ruta absoluta no vale como URL de módulo: hay que pasarla a file://
const { render } = await import(pathToFileURL(resolve(root, '.prerender/prerender.mjs')).href)

const PAGES = [
  ['docs/index.html', '/'],
  ['docs/en/index.html', '/en/'],
  ['docs/cv/index.html', '/cv/'],
  ['docs/en/cv/index.html', '/en/cv/'],
]

const EMPTY = '<div id="root"></div>'

for (const [file, pathname] of PAGES) {
  const target = resolve(root, file)
  const html = readFileSync(target, 'utf8')
  if (!html.includes(EMPTY)) throw new Error(`prerender: no encuentro ${EMPTY} en ${file}`)

  const markup = render(pathname)
  if (markup.length < 500) throw new Error(`prerender: ${file} ha salido casi vacío (${markup.length})`)

  writeFileSync(target, html.replace(EMPTY, `<div id="root">${markup}</div>`))
  const text = markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  console.log(`${file}: ${text.length} caracteres de texto en el HTML`)
}
