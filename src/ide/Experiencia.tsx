/**
 * experiencia.md — los siete puestos, cada uno como un bloque plegable.
 *
 * El plegado del editor hace aquí el trabajo que antes hacía un acordeón: ves
 * los siete titulares de un vistazo y abres el que te interese.
 */

import { useState } from 'react'

import { profile } from '../content/profile'
import { projectCompany } from '../content/stages'
import { usePick } from '../i18n'
import { blank, CodeFile, type Line } from './CodeFile'
import styles from './Ide.module.css'

const T = {
  title: { es: 'Experiencia', en: 'Experience' },
  intro: {
    es: 'De Caracas a equipos cien por cien remotos. Despliega el puesto que te interese.',
    en: 'From Caracas to fully remote teams. Unfold whichever role interests you.',
  },
  visit: { es: 'ver el producto', en: 'see the product' },
}

export function Experiencia() {
  const tr = usePick()
  // El más reciente abierto; el resto plegados.
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current)
      if (!next.delete(index)) next.add(index)
      return next
    })

  const lines: Line[] = [
    {
      node: (
        <>
          <span className={styles.punct}># </span>
          <h2 className={styles.h1}>{tr(T.title)}</h2>
        </>
      ),
    },
    blank,
    { node: <span className={styles.com}>&lt;!-- {tr(T.intro)} --&gt;</span> },
    blank,
  ]

  profile.experience.forEach((job, index) => {
    const isOpen = open.has(index)
    const project = profile.projects.find((p) => projectCompany[p.name] === job.company)

    lines.push({
      fold: { open: isOpen, onToggle: () => toggle(index), summary: `${tr(job.role)} · ${job.company}` },
      node: (
        <>
          <span className={styles.punct}>## </span>
          <h3 className={styles.h2}>
            {job.company} <span className={styles.dim}>— {tr(job.role)}</span>
          </h3>
        </>
      ),
    })

    lines.push(
      {
        hidden: !isOpen,
        node: (
          <>
            <span className={styles.punct}>_</span>
            <span className={styles.str}>
              {tr(job.period)} · {tr(job.place)}
            </span>
            <span className={styles.punct}>_</span>
          </>
        ),
      },
      { hidden: !isOpen },
      { hidden: !isOpen, node: tr(job.summary) },
    )

    if (project?.url) {
      lines.push({
        hidden: !isOpen,
        node: (
          <>
            <span className={styles.punct}>[</span>
            <a className={styles.link} href={project.url} target="_blank" rel="noreferrer">
              {tr(T.visit)}: {project.name}
            </a>
            <span className={styles.punct}>]({project.url})</span>
          </>
        ),
      })
    }

    lines.push(blank)
  })

  return <CodeFile lines={lines} />
}
