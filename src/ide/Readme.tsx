/** README.md — la portada, escrita como lo que es: un readme. */

import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { blank, CodeFile, type Line } from './CodeFile'
import styles from './Ide.module.css'

const T = {
  role: {
    es: 'Senior Frontend Developer · Angular · 10+ años · Remoto',
    en: 'Senior Frontend Developer · Angular · 10+ years · Remote',
  },
  nowTitle: { es: 'Ahora', en: 'Now' },
  now: {
    es: 'Modernizando un producto legacy en Angular en Belender, en remoto.',
    en: 'Modernising a legacy Angular product at Belender, remotely.',
  },
  available: { es: 'Disponible para nuevos proyectos.', en: 'Available for new work.' },
  busy: { es: 'Agenda completa ahora mismo.', en: 'Fully booked right now.' },
  linksTitle: { es: 'Enlaces', en: 'Links' },
  cv: { es: 'CV en PDF', en: 'CV as PDF' },
  hint: {
    es: 'Abre las pestañas de arriba, o pregunta lo que quieras en la terminal.',
    en: 'Open the tabs above, or ask anything in the terminal.',
  },
}

export function Readme() {
  const tr = usePick()

  const links: [string, string][] = [
    ['LinkedIn', profile.linkedin],
    ['GitHub', profile.github],
    ['Email', `mailto:${profile.email}`],
    [tr(T.cv), profile.cvUrl],
  ]

  const lines: Line[] = [
    {
      node: (
        <>
          <span className={styles.punct}># </span>
          <span className={styles.h1}>{profile.name}</span>
        </>
      ),
    },
    blank,
    {
      node: (
        <>
          <span className={styles.punct}>&gt; </span>
          <span className={styles.str}>{tr(T.role)}</span>
        </>
      ),
    },
    blank,
    { node: tr(profile.about) },
    blank,
    {
      node: (
        <>
          <span className={styles.punct}>## </span>
          <span className={styles.h2}>{tr(T.nowTitle)}</span>
        </>
      ),
    },
    blank,
    {
      node: (
        <>
          <span className={styles.punct}>- </span>
          {tr(T.now)}
        </>
      ),
    },
    {
      node: (
        <>
          <span className={styles.punct}>- </span>
          <span className={profile.available ? styles.available : undefined}>
            {profile.available && <i aria-hidden />}
            {tr(profile.available ? T.available : T.busy)}
          </span>
        </>
      ),
    },
    blank,
    {
      node: (
        <>
          <span className={styles.punct}>## </span>
          <span className={styles.h2}>{tr(T.linksTitle)}</span>
        </>
      ),
    },
    blank,
    ...links.map(
      ([label, href]): Line => ({
        node: (
          <>
            <span className={styles.punct}>- [</span>
            <a
              className={styles.link}
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noreferrer"
            >
              {label}
            </a>
            <span className={styles.punct}>]</span>
            <span className={`${styles.punct} ${styles.url}`}>({href})</span>
          </>
        ),
      }),
    ),
    blank,
    { node: <span className={styles.com}>&lt;!-- {tr(T.hint)} --&gt;</span> },
  ]

  return <CodeFile lines={lines} />
}
