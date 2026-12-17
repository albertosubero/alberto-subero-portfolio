/**
 * Experiencia.
 *
 * Siete puestos en siete filas finas. Cada una se despliega si interesa, y el
 * proyecto de esa empresa —lo único verificable del portfolio— vive dentro de
 * la fila a la que pertenece, no en una sección aparte.
 */

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { profile } from '../content/profile'
import { projectCompany } from '../content/stages'
import { usePick } from '../i18n'
import { Decode } from './Decode'
import styles from './Home.module.css'

const T = {
  label: { es: '✦ Experiencia', en: '✦ Experience' },
  kana: { es: 'エクスペリエンス', en: 'エクスペリエンス' },
  hint: {
    es: 'Despliega el puesto que te interese.',
    en: 'Open whichever role interests you.',
  },
  visit: { es: 'Ver el producto', en: 'See the product' },
}

export function Experience() {
  const tr = usePick()
  const reduceMotion = useReducedMotion()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className={styles.section} id="experiencia">
      <div className={styles.grid}>
        <p className={styles.label}>
          <Decode text={tr(T.label)} />
          <span className={styles.kana} aria-hidden>
            {tr(T.kana)}
          </span>
        </p>

        <div>
          <p className={styles.sub} style={{ margin: '0 0 10px' }}>
            {tr(profile.about)}
          </p>
          <p className={styles.label} style={{ margin: '0 0 26px' }}>
            {tr(T.hint)}
          </p>

          <ul className={styles.rows}>
            {profile.experience.map((job, index) => {
              const expanded = open === index
              const project = profile.projects.find((p) => projectCompany[p.name] === job.company)

              return (
                <li className={styles.row} key={`${job.company}-${index}`}>
                  <button
                    type="button"
                    className={styles.rowHead}
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    <span className={styles.rowRole}>
                      {tr(job.role)}{' '}
                      <span className={styles.rowCompany}>{job.company}</span>
                    </span>
                    <span className={styles.rowPeriod}>{tr(job.period)}</span>
                    <span className={styles.rowPlus} aria-hidden>
                      +
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        className={styles.rowBody}
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <p className={styles.rowText}>{tr(job.summary)}</p>
                        {project?.url && (
                          <a className={styles.rowLink} href={project.url} target="_blank" rel="noreferrer">
                            {tr(T.visit)} — {project.name} ↗
                          </a>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
