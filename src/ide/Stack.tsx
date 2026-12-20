/** stack.ts — el stack como lo que sería en el repositorio: una constante. */

import { racks } from '../content/stack'
import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { blank, CodeFile, type Line } from './CodeFile'
import styles from './Ide.module.css'

const T = {
  intro: {
    es: 'Angular es la casa; el resto son herramientas que uso',
    en: 'Angular is home; the rest are tools I reach for',
  },
  intro2: {
    es: 'cuando el problema las pide.',
    en: 'when the problem asks for them.',
  },
  education: { es: 'formación', en: 'education' },
}

/** `Núcleo Angular` -> `nucleoAngular`, para que parezca una clave de verdad. */
function toKey(label: string): string {
  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/\s+/)
    .map((word, i) => (i === 0 ? word : word[0]!.toUpperCase() + word.slice(1)))
    .join('')
}

function Strings({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item, i) => (
        <span key={item}>
          <span className={styles.str}>'{item}'</span>
          {i < items.length - 1 && <span className={styles.punct}>, </span>}
        </span>
      ))}
    </>
  )
}

export function Stack() {
  const tr = usePick()

  const lines: Line[] = [
    { node: <span className={styles.com}>// {tr(T.intro)}</span> },
    { node: <span className={styles.com}>// {tr(T.intro2)}</span> },
    blank,
    {
      node: (
        <>
          <span className={styles.kw}>export const </span>
          <span className={styles.prop}>stack</span>
          <span className={styles.punct}> = {'{'}</span>
        </>
      ),
    },
  ]

  for (const rack of racks) {
    lines.push({
      node: (
        <>
          {'  '}
          <span className={styles.prop}>{toKey(tr(rack.name))}</span>
          <span className={styles.punct}>: [</span>
          <Strings items={rack.items} />
          <span className={styles.punct}>],</span>
          <span className={styles.com}> // {tr(rack.name)}</span>
        </>
      ),
    })
  }

  lines.push(
    {
      node: (
        <>
          {'  '}
          <span className={styles.prop}>{tr(T.education)}</span>
          <span className={styles.punct}>: [</span>
          <Strings items={profile.education.map((item) => `${tr(item.title)} · ${item.school}`)} />
          <span className={styles.punct}>],</span>
        </>
      ),
    },
    { node: <span className={styles.punct}>{'}'} as const</span> },
  )

  return <CodeFile lines={lines} />
}
