/**
 * Búsqueda local sobre el CV, para las preguntas escritas con palabras propias.
 *
 * No es un modelo: cruza las palabras de la pregunta con un índice construido
 * a partir de `src/content` y devuelve los fragmentos que mejor encajan. Es lo
 * que contesta mientras no haya IA detrás, y lo que seguirá contestando si la
 * API falla. Cuando no encuentra nada lo dice, en lugar de inventarse algo.
 */

import { profile } from '../content/profile'
import { racks } from '../content/stack'
import { pick } from '../i18n'

import type { Lang, Phrase } from '../i18n'
import type { Line } from './engine'

type Entry = {
  /** Texto sobre el que se busca, ya normalizado. */
  haystack: string
  /** Peso extra: un puesto reciente pesa más que uno de 2015. */
  boost: number
  lines: (lang: Lang) => Line[]
}

/** Sin tildes, sin signos y en minúsculas, para que "formacion" encuentre "formación". */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9+#.\s]/g, ' ')
}

const STOPWORDS = new Set([
  'que', 'cual', 'cuales', 'como', 'donde', 'cuando', 'quien', 'con', 'para', 'por', 'del', 'las',
  'los', 'una', 'uno', 'unos', 'unas', 'the', 'what', 'which', 'how', 'where', 'when', 'who', 'and',
  'for', 'with', 'his', 'her', 'their', 'does', 'did', 'has', 'have', 'you', 'your', 'are', 'any',
  'about', 'sobre', 'tiene', 'tienes', 'sabe', 'sabes', 'trabajo', 'anos', 'experiencia',
])

function tokens(text: string): string[] {
  return normalise(text)
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word))
}

function phrase(pair: Phrase): string {
  return `${pair.es} ${pair.en}`
}

/** El índice se construye una sola vez, al cargar el módulo. */
const entries: Entry[] = []

entries.push({
  haystack: normalise(`${profile.name} ${profile.role} ${profile.stack} ${phrase(profile.about)}`),
  boost: 1,
  lines: (lang) => [
    { kind: 'out', text: pick(profile.about, lang) },
    { kind: 'dim', text: '/sobre' },
  ],
})

profile.experience.forEach((job, index) => {
  entries.push({
    haystack: normalise(
      `${phrase(job.role)} ${job.company} ${phrase(job.place)} ${phrase(job.period)} ${phrase(job.summary)}`,
    ),
    boost: index < 3 ? 1.4 : 1,
    lines: (lang) => [
      { kind: 'head', text: `${pick(job.role, lang)} · ${job.company} · ${pick(job.period, lang)}` },
      { kind: 'out', text: pick(job.summary, lang) },
    ],
  })
})

profile.projects.forEach((project) => {
  entries.push({
    haystack: normalise(`${project.name} ${phrase(project.summary)} ${project.tags.join(' ')}`),
    boost: 1.1,
    lines: (lang) => {
      const lines: Line[] = [
        { kind: 'head', text: project.name },
        { kind: 'out', text: pick(project.summary, lang) },
        { kind: 'tags', items: project.tags },
      ]
      if (project.url) lines.push({ kind: 'link', text: project.url, href: project.url })
      return lines
    },
  })
})

racks.forEach((rack) => {
  entries.push({
    haystack: normalise(`${phrase(rack.name)} ${rack.items.join(' ')}`),
    boost: 1.2,
    lines: (lang) => [
      { kind: 'head', text: pick(rack.name, lang) },
      { kind: 'tags', items: rack.items },
    ],
  })
})

entries.push({
  haystack: normalise(
    profile.education.map((item) => `${phrase(item.title)} ${item.school}`).join(' ') + ' estudios formacion education',
  ),
  boost: 1,
  lines: (lang) =>
    profile.education.flatMap((item): Line[] => [
      { kind: 'out', text: pick(item.title, lang) },
      { kind: 'dim', text: item.school },
    ]),
})

entries.push({
  haystack: normalise(
    `${profile.email} ${profile.linkedin} ${profile.github} contacto contratar disponible email correo contact hire available`,
  ),
  boost: 1,
  lines: (lang) => [
    {
      kind: 'out',
      text: pick(
        {
          es: profile.available ? 'Sí, estoy disponible. Escríbeme:' : 'Ahora mismo no estoy disponible, pero escríbeme:',
          en: profile.available ? "Yes, I'm available. Get in touch:" : "I'm not available right now, but do write:",
        },
        lang,
      ),
    },
    { kind: 'link', text: profile.email, href: `mailto:${profile.email}` },
    { kind: 'link', text: profile.linkedin, href: profile.linkedin },
  ],
})

/**
 * Busca la pregunta en el índice. `null` significa que no hay nada que decir:
 * quien llama decide qué responder entonces.
 */
export function searchCv(question: string, lang: Lang): Line[] | null {
  const words = tokens(question)
  if (words.length === 0) return null

  const scored = entries
    .map((entry) => {
      let score = 0
      for (const word of words) {
        if (entry.haystack.includes(word)) score += word.length * entry.boost
      }
      return { entry, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  if (scored.length === 0) return null

  const best = scored[0]!
  // Solo acompañamos el primer resultado si está cerca: así no se vuelca medio
  // CV cada vez que alguien escribe "angular".
  const hits = scored.filter((item) => item.score >= best.score * 0.75).slice(0, 2)

  const lines: Line[] = []
  hits.forEach((hit, index) => {
    if (index > 0) lines.push({ kind: 'gap' })
    lines.push(...hit.entry.lines(lang))
  })
  return lines
}
