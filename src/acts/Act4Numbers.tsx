import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from 'framer-motion'
import { stats, type Stat } from '../content/stats'
import styles from './Act4Numbers.module.css'
import { usePick } from '../i18n'
import { T } from '../i18n/strings'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const randomBit = () => (Math.random() < 0.5 ? '0' : '1')

/** La decodificación corre por tiempo, no por scroll: un solo disparo al entrar. */
const DECODE_MS = 1150
const STAGGER_MS = 130

type Phase = 'idle' | 'in' | 'out'
type Frame = { phase: 'binary' | 'convert' | 'decimal'; main: string; sub: string }

/**
 * Estado de una cifra según su avance t (0..1):
 * 0.10–0.50 los bits se fijan de izquierda a derecha, 0.50–0.60 conversión,
 * 0.60–0.95 el decimal cuenta hasta el valor final.
 */
function frameAt(t: number, stat: Stat): Frame {
  const bin = stat.value.toString(2)
  if (t < 0.5) {
    const locked = Math.floor(clamp01((t - 0.1) / 0.4) * bin.length)
    return {
      phase: 'binary',
      main: Array.from(bin, (bit, i) => (i < locked ? bit : randomBit())).join(''),
      sub: locked ? `0b${bin.slice(0, locked)}` : '0b',
    }
  }
  if (t < 0.6) return { phase: 'convert', main: bin, sub: `0b${bin} → ?` }
  const k = clamp01((t - 0.6) / 0.35)
  const eased = 1 - Math.pow(1 - k, 3)
  return {
    phase: 'decimal',
    main: `${stat.prefix ?? ''}${Math.round(eased * stat.value)}`,
    sub: `0b${bin} → ${stat.value}`,
  }
}

const cellVariants: Variants = {
  idle: { opacity: 0, y: 26 },
  in: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  out: { opacity: 0, y: -26, transition: { duration: 0.4, ease: [0.4, 0, 1, 1] } },
}

const gridVariants: Variants = {
  idle: {},
  in: { transition: { staggerChildren: STAGGER_MS / 1000 } },
  out: { transition: { staggerChildren: 0.05 } },
}

function StatCell({ stat, index, phase }: { stat: Stat; index: number; phase: Phase }) {
  const tr = usePick()
  const reduceMotion = useReducedMotion()
  const [frame, setFrame] = useState<Frame>(() => frameAt(reduceMotion ? 1 : 0, stat))

  // Un solo disparo al entrar: el reloj lo lleva rAF, el scroll ya no participa
  useEffect(() => {
    if (phase !== 'in') return
    if (reduceMotion) {
      setFrame(frameAt(1, stat))
      return
    }
    const begin = performance.now() + index * STAGGER_MS
    let raf = 0
    const tick = (now: number) => {
      const t = clamp01((now - begin) / DECODE_MS)
      setFrame(frameAt(t, stat))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, reduceMotion, index, stat])

  return (
    <motion.li className={styles.card} data-phase={frame.phase} variants={cellVariants}>
      <span className={styles.index}>({String(index + 1).padStart(2, '0')})</span>
      <p className={styles.number} aria-label={`${stat.prefix ?? ''}${stat.value} ${tr(stat.label)}`}>
        <span aria-hidden>{frame.main}</span>
      </p>
      <p className={styles.binary} aria-hidden>
        {frame.sub}
      </p>
      <p className={styles.label}>{tr(stat.label)}</p>
      <p className={styles.detail}>{tr(stat.detail)}</p>
    </motion.li>
  )
}

export function Act4Numbers() {
  const tr = usePick()
  const sectionRef = useRef<HTMLElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')

  // La sección es sticky, así que `useInView` no sirve: se mide con dos umbrales
  // de avance. Entrar y salir son estados, no una interpolación con el scroll.
  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  useMotionValueEvent(p, 'change', (v) => {
    setPhase(v > 0.82 ? 'out' : v > 0.02 ? 'in' : 'idle')
  })

  return (
    <section ref={sectionRef} className={styles.root} data-act="04" aria-labelledby="act4-title">
      <motion.div className={styles.sticky} initial="idle" animate={phase} variants={gridVariants}>
        <motion.header className={styles.head} variants={cellVariants}>
          <div>
            <p className={styles.kicker}>{tr(T.act4.kicker)}</p>
            <h2 id="act4-title" className={styles.title}>
              {tr(T.act4.titleTop)} <span>{tr(T.act4.titleBottom)}</span>
            </h2>
          </div>
          <p className={styles.hint}>{tr(T.act4.binaryHint)}</p>
        </motion.header>

        <motion.ul className={styles.grid} variants={gridVariants}>
          {stats.map((stat, i) => (
            <StatCell key={stat.label.es} stat={stat} index={i} phase={phase} />
          ))}
        </motion.ul>

        <motion.footer className={styles.outro} variants={cellVariants}>
          <p className={styles.outroText}>
            {tr(T.act4.partial)} <span>{tr(T.act4.rest)}</span>
          </p>
          <p className={styles.kicker}>{tr(T.act4.nextKicker)}</p>
        </motion.footer>
      </motion.div>
    </section>
  )
}
