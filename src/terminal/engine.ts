/**
 * El cerebro local de la terminal.
 *
 * Todo lo que responde aquí sale del CV que ya vive en `src/content`: ni una
 * frase inventada y ni una llamada a la red. Cuando exista el Worker con el
 * modelo detrás, esto seguirá siendo la red de seguridad — si la API falla o
 * está caída, la terminal contesta igual en lugar de quedarse muda.
 */

import { profile } from '../content/profile'
import { racks } from '../content/stack'
import { stages } from '../content/stages'
import { stats } from '../content/stats'
import { pick } from '../i18n'

import type { Lang, Phrase } from '../i18n'

export type Line =
  | { kind: 'in'; text: string }
  | { kind: 'out'; text: string }
  | { kind: 'dim'; text: string }
  | { kind: 'head'; text: string }
  | { kind: 'link'; text: string; href: string }
  | { kind: 'tags'; items: string[] }
  | { kind: 'err'; text: string }
  | { kind: 'gap' }

export type Command = {
  /** Lo que se muestra en /help y lo que completa el tabulador. */
  name: Phrase
  /** Todo lo que se acepta al teclear, en los dos idiomas. */
  aliases: string[]
  hint: Phrase
  run: (lang: Lang) => Line[]
}

const gap: Line = { kind: 'gap' }

// ---------------------------------------------------------------- comandos

function about(lang: Lang): Line[] {
  return [
    { kind: 'head', text: `${profile.name} — ${profile.role}` },
    { kind: 'out', text: pick(profile.about, lang) },
    gap,
    {
      kind: 'dim',
      text: pick(
        {
          es: 'Pregunta lo que quieras, o prueba /experiencia, /stack o /contacto.',
          en: 'Ask me anything, or try /experience, /stack or /contact.',
        },
        lang,
      ),
    },
  ]
}

function experience(lang: Lang): Line[] {
  const lines: Line[] = []
  for (const stage of stages) {
    lines.push({ kind: 'head', text: `${pick(stage.name, lang)} · ${pick(stage.range, lang)}` })
    for (const i of stage.jobs) {
      const job = profile.experience[i]
      if (!job) continue
      lines.push({
        kind: 'out',
        text: `${pick(job.role, lang)} · ${job.company} · ${pick(job.period, lang)}`,
      })
      lines.push({ kind: 'dim', text: pick(job.summary, lang) })
    }
    lines.push(gap)
  }
  lines.pop()
  return lines
}

function stack(lang: Lang): Line[] {
  const lines: Line[] = []
  for (const rack of racks) {
    lines.push({ kind: 'head', text: pick(rack.name, lang) })
    lines.push({ kind: 'tags', items: rack.items })
  }
  return lines
}

function projects(lang: Lang): Line[] {
  const lines: Line[] = []
  for (const project of profile.projects) {
    lines.push({ kind: 'head', text: project.name })
    lines.push({ kind: 'out', text: pick(project.summary, lang) })
    lines.push({ kind: 'tags', items: project.tags })
    if (project.url) lines.push({ kind: 'link', text: project.url, href: project.url })
    lines.push(gap)
  }
  lines.pop()
  return lines
}

function numbers(lang: Lang): Line[] {
  return stats.flatMap((stat): Line[] => [
    { kind: 'out', text: `${stat.prefix ?? ''}${stat.value}  ${pick(stat.label, lang)}` },
    { kind: 'dim', text: pick(stat.detail, lang) },
  ])
}

function contact(lang: Lang): Line[] {
  return [
    {
      kind: 'head',
      text: pick(
        { es: profile.available ? 'Disponible' : 'No disponible', en: profile.available ? 'Available' : 'Not available' },
        lang,
      ),
    },
    { kind: 'link', text: profile.email, href: `mailto:${profile.email}` },
    { kind: 'link', text: profile.linkedin, href: profile.linkedin },
    { kind: 'link', text: profile.github, href: profile.github },
  ]
}

function cv(lang: Lang): Line[] {
  return [
    { kind: 'out', text: pick({ es: 'CV en PDF:', en: 'CV as a PDF:' }, lang) },
    {
      kind: 'link',
      text: pick({ es: 'descargar (español)', en: 'download (Spanish)' }, lang),
      href: profile.cvUrl,
    },
  ]
}

function education(lang: Lang): Line[] {
  return profile.education.flatMap((item): Line[] => [
    { kind: 'out', text: pick(item.title, lang) },
    { kind: 'dim', text: item.school },
  ])
}

export const commands: Command[] = [
  {
    name: { es: '/sobre', en: '/about' },
    aliases: ['/sobre', '/about', '/quien', '/who'],
    hint: { es: 'quién soy en un párrafo', en: 'who I am in one paragraph' },
    run: about,
  },
  {
    name: { es: '/experiencia', en: '/experience' },
    aliases: ['/experiencia', '/experience', '/exp', '/trabajo', '/work'],
    hint: { es: 'diez años en tres tramos', en: 'ten years in three stages' },
    run: experience,
  },
  {
    name: { es: '/stack', en: '/stack' },
    aliases: ['/stack', '/skills', '/tecnologias', '/tech'],
    hint: { es: 'con qué construyo', en: 'what I build with' },
    run: stack,
  },
  {
    name: { es: '/proyectos', en: '/projects' },
    aliases: ['/proyectos', '/projects', '/portfolio'],
    hint: { es: 'productos en producción', en: 'products that shipped' },
    run: projects,
  },
  {
    name: { es: '/cifras', en: '/numbers' },
    aliases: ['/cifras', '/numbers', '/stats'],
    hint: { es: 'el CV en números', en: 'the CV in numbers' },
    run: numbers,
  },
  {
    name: { es: '/formacion', en: '/education' },
    aliases: ['/formacion', '/formación', '/education', '/estudios'],
    hint: { es: 'dónde estudié', en: 'where I studied' },
    run: education,
  },
  {
    name: { es: '/cv', en: '/cv' },
    aliases: ['/cv', '/pdf', '/descargar', '/download'],
    hint: { es: 'el PDF de toda la vida', en: 'the good old PDF' },
    run: cv,
  },
  {
    name: { es: '/contacto', en: '/contact' },
    aliases: ['/contacto', '/contact', '/email', '/hablemos'],
    hint: { es: 'cómo llegar a mí', en: 'how to reach me' },
    run: contact,
  },
]

export function help(lang: Lang): Line[] {
  const lines: Line[] = [
    {
      kind: 'dim',
      text: pick(
        {
          es: 'Escribe una pregunta con tus palabras, o usa un comando:',
          en: 'Type a question in your own words, or use a command:',
        },
        lang,
      ),
    },
  ]
  for (const command of commands) {
    lines.push({ kind: 'out', text: `${pick(command.name, lang).padEnd(14)}${pick(command.hint, lang)}` })
  }
  lines.push({ kind: 'out', text: `${'/clear'.padEnd(14)}${pick({ es: 'limpiar la pantalla', en: 'clear the screen' }, lang)}` })
  lines.push({
    kind: 'out',
    text: `${(lang === 'es' ? '/en' : '/es').padEnd(14)}${pick({ es: 'switch to English', en: 'cambiar a español' }, lang)}`,
  })
  return lines
}

/** Devuelve el comando que corresponde a lo tecleado, o null si no es ninguno. */
export function matchCommand(input: string): Command | null {
  const key = input.trim().toLowerCase().split(/\s+/)[0] ?? ''
  return commands.find((command) => command.aliases.includes(key)) ?? null
}

/** Nombres que ofrece el tabulador, en el idioma de la página. */
export function completions(lang: Lang): string[] {
  return [...commands.map((command) => pick(command.name, lang)), '/help', '/clear', lang === 'es' ? '/en' : '/es']
}
