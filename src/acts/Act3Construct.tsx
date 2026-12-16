import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { profile } from '../content/profile'
import { BinaryPortrait } from '../components/BinaryPortrait'
import styles from './Act3Construct.module.css'
import { usePick } from '../i18n'
import { T } from '../i18n/strings'

/**
 * Línea de titular que sube desde una máscara.
 *
 * Antes iba interpolada al scroll, así que había que recorrer todo su rango
 * para verla entera. Ahora es una transición de estado: entra una vez al
 * aparecer y sale una vez al marcharse, en un solo gesto de scroll.
 */
function Line({
  shown,
  past,
  index,
  drift,
  className,
  children,
}: {
  shown: boolean
  /** Si el acto ya quedó atrás, la línea se va por arriba en vez de por abajo. */
  past: boolean
  index: number
  drift: number
  className?: string
  children: ReactNode
}) {
  return (
    <span className={`${styles.mask} ${className ?? ''}`}>
      <motion.span
        className={styles.line}
        initial={{ y: '110%', x: `${drift}vw` }}
        animate={shown ? { y: '0%', x: '0vw' } : { y: past ? '-110%' : '110%', x: `${drift}vw` }}
        transition={{ duration: 0.72, delay: (shown ? index : 3 - index) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/** Entrada: una línea blanca se abre hasta llenar la pantalla y aparece el saludo. */
function ConstructIntro({ onWhite }: { onWhite: (white: boolean) => void }) {
  const tr = usePick()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const bootOpacity = useTransform(p, [0, 0.04, 0.1], [1, 1, 0])
  const inset = useTransform(p, [0.04, 0.3], [49.8, 0])
  useMotionValueEvent(inset, 'change', (v) => onWhite(v < 20))
  const clipPath = useTransform(inset, (v) => `inset(${v}% 0 ${v}% 0)`)
  const labelsOpacity = useTransform(p, [0.62, 0.72], [0, 1])

  // El titular vive en un contenedor sticky: su caja no se mueve de la pantalla,
  // así que la visibilidad no sirve para dispararlo. Dos umbrales del scroll sí,
  // y siguen siendo un cambio de estado: una entrada y una salida, no una
  // interpolación que obligue a recorrer todo el rango.
  const [phase, setPhase] = useState<'before' | 'in' | 'after'>('before')
  useMotionValueEvent(p, 'change', (v) => setPhase(v < 0.18 ? 'before' : v > 0.82 ? 'after' : 'in'))

  return (
    <section ref={ref} className={styles.intro} data-act="03" aria-label="Acto 3: el Construct">
      <div className={styles.sticky}>
        <motion.p className={styles.boot} style={{ opacity: bootOpacity }} aria-hidden>
          {tr(T.act3.booting)}
        </motion.p>

        <motion.div className={styles.white} style={{ clipPath }}>
          <div className={styles.columns} aria-hidden />
          <h2 className={styles.headline}>
            <Line shown={phase === 'in'} past={phase === 'after'} index={0} drift={4}>
              {tr(T.act3.hi)}
            </Line>
            <Line shown={phase === 'in'} past={phase === 'after'} index={1} drift={-3} className={styles.indent}>
              {tr(T.act3.iAm)}
            </Line>
            <Line shown={phase === 'in'} past={phase === 'after'} index={2} drift={5}>
              Frontend
            </Line>
            <Line shown={phase === 'in'} past={phase === 'after'} index={3} drift={-2} className={styles.indentSmall}>
              <span className={styles.outline}>Developer</span>
            </Line>
          </h2>

          <motion.ul className={styles.labels} style={{ opacity: labelsOpacity }} aria-hidden>
            <li>{tr(T.act3.label)}</li>
            <li>{tr(T.act3.seniorLine).replace('{stack}', profile.stack.toLowerCase())}</li>
            <li>{tr(T.act3.remote)}</li>
          </motion.ul>
        </motion.div>
      </div>
    </section>
  )
}

/** Frase final que cruza la pantalla en direcciones opuestas. */
function Statement() {
  const tr = usePick()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const left = useTransform(p, [0, 1], ['12%', '-18%'])
  const right = useTransform(p, [0, 1], ['-20%', '8%'])

  return (
    <div ref={ref} className={styles.statement} aria-label={tr(T.act3.headline)}>
      <motion.p style={{ x: left }} aria-hidden>
        {tr(T.act3.fromWireframe)} <span className={styles.arrow}>→</span>
      </motion.p>
      <motion.p style={{ x: right }} aria-hidden>
        <span className={styles.highlight}>{tr(T.act3.toProduct)}</span> {tr(T.act3.finalWord)}
      </motion.p>
    </div>
  )
}

const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const },
}

export function Act3Construct({ onWhite }: { onWhite: (white: boolean) => void }) {
  const tr = usePick()
  return (
    <>
      <ConstructIntro onWhite={onWhite} />

      <section className={styles.about} data-act="03" data-hud="light" aria-labelledby="about-title">
        <div className={styles.columns} aria-hidden />

        <div className={styles.grid}>
          <motion.figure className={styles.portrait} {...reveal}>
            <BinaryPortrait portrait={profile.portrait} alt={tr(T.act3.portraitAlt).replace('{name}', profile.name)} />
            <figcaption>{tr(T.act3.hoverHint)}</figcaption>
          </motion.figure>

          <div className={styles.text}>
            <motion.p className={styles.label} {...reveal}>
              {tr(T.act3.label)}
            </motion.p>
            <motion.h3 id="about-title" className={styles.lead} {...reveal}>
              {tr(T.act3.lead)}
            </motion.h3>
            <motion.p className={styles.body} {...reveal}>
              {tr(T.act3.body)}
            </motion.p>
            <motion.div className={styles.meta} {...reveal}>
              {profile.available && <span className={styles.available}>{tr(T.act3.available)}</span>}
              <a href={profile.cvUrl} target="_blank" rel="noreferrer">
                {tr(T.act3.downloadCv)} ↗
              </a>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </motion.div>
          </div>
        </div>

        <Statement />

        <p className={styles.next} aria-hidden>
          {tr(T.act3.nextKicker)}
        </p>
      </section>
    </>
  )
}
