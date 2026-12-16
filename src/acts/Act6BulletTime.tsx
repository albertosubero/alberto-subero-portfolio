import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { profile } from '../content/profile'
import { projectCompany, stages } from '../content/stages'
import { currentLang, pick } from '../i18n'
import { createGlyphAtlas, type GlyphAtlas } from '../three/glyphAtlas'
import { BulletTimeScene, type TimeState } from '../three/BulletTimeScene'
import styles from './Act6BulletTime.module.css'
import { usePick } from '../i18n'
import { T } from '../i18n/strings'

// El idioma es fijo mientras viva la página: resolvemos una vez y los tipos
// de abajo siguen viendo cadenas normales.
const lang = currentLang()
const jobs = profile.experience.map((job) => ({
  role: pick(job.role, lang),
  company: job.company,
  place: pick(job.place, lang),
  period: pick(job.period, lang),
  summary: pick(job.summary, lang),
}))

// Los proyectos del antiguo túnel, colgando ahora del puesto que les toca
const linksByCompany = profile.projects.reduce<Record<string, { name: string; url: string }[]>>((acc, project) => {
  const company = projectCompany[project.name]
  if (!company || !project.url) return acc
  ;(acc[company] ??= []).push({ name: project.name, url: project.url })
  return acc
}, {})

// Cada tramo agrupa varios puestos: el scroll recorre tres paradas, no siete
const groups = stages.map((stage) => ({
  name: pick(stage.name, lang),
  range: pick(stage.range, lang),
  jobs: stage.jobs.map((i) => jobs[i]).filter(Boolean),
}))

// Fracción del scroll reservada al titular del acto
const INTRO = 0.1
// Alto por parada. Con 115 el acto pedía diez pantallas y cansaba
const VH_PER_STAGE = 65

function useGlyphAtlas() {
  const [atlas, setAtlas] = useState<GlyphAtlas | null>(null)
  useEffect(() => {
    let cancelled = false
    createGlyphAtlas().then((a) => !cancelled && setAtlas(a))
    return () => {
      cancelled = true
    }
  }, [])
  return atlas
}

/** Indicador de "velocidad del tiempo": lee el estado de la escena en cada frame. */
function TimeMeter({ state }: { state: RefObject<TimeState> }) {
  const tr = usePick()
  const barRef = useRef<HTMLSpanElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const flow = state.current.flow
      barRef.current!.style.transform = `scaleX(${Math.min(1, flow / 3.5)})`
      valueRef.current!.textContent = `×${flow.toFixed(2)}`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state])

  return (
    <div className={styles.meter} aria-hidden>
      <span className={styles.meterLabel}>
        {tr(T.act6.timeSpeed)} <span ref={valueRef}>×0.03</span>
      </span>
      <span className={styles.meterTrack}>
        <span ref={barRef} />
      </span>
    </div>
  )
}

/**
 * Un puesto dentro de la etapa.
 *
 * No usa <details>: su apertura no es animable. Con estado propio y `height:
 * auto` de Framer el despliegue se puede medir y acompañar.
 */
function Role({ job, open, onToggle }: { job: (typeof jobs)[number]; open: boolean; onToggle: () => void }) {
  const links = linksByCompany[job.company] ?? []
  return (
    <li className={styles.roleItem} data-open={open || undefined}>
      <button type="button" className={styles.roleHead} onClick={onToggle} aria-expanded={open}>
        <span className={styles.detailRole}>{job.role}</span>
        <span className={styles.detailMeta}>
          {job.company} · {job.period}
        </span>
        <span className={styles.roleMark} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className={styles.roleBody}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.34, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.22 } }}
          >
            <p className={styles.summary}>{job.summary}</p>
            {links.length > 0 && (
              <p className={styles.links}>
                {links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener">
                    {link.name} ↗
                  </a>
                ))}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export function Act6BulletTime() {
  const tr = usePick()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  const atlas = useGlyphAtlas()
  const state = useRef<TimeState>({ time: 0, flow: 0.03 })
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  // El primer tramo del scroll es solo para el titular; después empieza la historia (0..1)
  const introOpacity = useTransform(p, [0, INTRO * 0.4, INTRO * 0.9], [1, 1, 0])
  const story = useTransform(p, (v) => Math.min(1, Math.max(0, (v - INTRO) / (1 - INTRO))))
  const [stage, setStage] = useState(-1)
  const [open, setOpen] = useState<string | null>(null)
  useMotionValueEvent(story, 'change', (v) => {
    const s = v * groups.length
    // El texto cambia a mitad del vuelo entre dos paradas
    setStage(v <= 0 ? -1 : Math.min(groups.length - 1, Math.floor(s + 0.1)))
  })

  // Saltar a una parada: se invierte el mismo mapeo que usa el scroll
  const jumpTo = useCallback((index: number) => {
    const node = ref.current
    if (!node) return
    const travel = node.offsetHeight - window.innerHeight
    const target = INTRO + ((index + 0.3) / groups.length) * (1 - INTRO)
    window.scrollTo({ top: node.offsetTop + travel * target, behavior: 'smooth' })
  }, [])

  return (
    <section
      ref={ref}
      className={styles.root}
      style={{ height: `${groups.length * VH_PER_STAGE + 200}vh` }}
      data-act="06"
      aria-labelledby="act6-title"
    >
      <div className={styles.sticky}>
        <motion.div
          className={styles.canvas}
          initial={{ opacity: 0 }}
          animate={{ opacity: atlas ? 1 : 0 }}
          transition={{ duration: 1.2 }}
        >
          {atlas && (
            <BulletTimeScene
              progress={story}
              intro={p}
              state={state}
              active={inView}
              atlas={atlas}
              count={groups.length}
            />
          )}
        </motion.div>

        <motion.div className={styles.intro} style={{ opacity: introOpacity }}>
          <p className={styles.kicker}>{tr(T.act6.kicker)}</p>
          <h2 id="act6-title" className={styles.title}>
            {tr(T.act6.experience)}
            <br />
            <span>{tr(T.act6.slowMotion)}</span>
          </h2>
          <p className={styles.hint}>{tr(T.act6.hint)}</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {stage >= 0 && (
            <motion.article
              key={stage}
              className={styles.card}
              initial={{ opacity: 0, x: -70, rotateY: 22, filter: 'blur(14px)' }}
              animate={{ opacity: 1, x: 0, rotateY: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 70, rotateY: -22, filter: 'blur(14px)' }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              onAnimationStart={() => setOpen(null)}
            >
              <p className={styles.index}>
                {tr(T.act6.stage)} {String(stage + 1).padStart(2, '0')} /{' '}
                {String(groups.length).padStart(2, '0')} · {groups[stage].jobs.length} {tr(T.act6.roles)}
              </p>
              <h3 className={styles.stageName}>{groups[stage].name}</h3>
              <p className={styles.meta}>{groups[stage].range}</p>

              <ul className={styles.roleList}>
                {groups[stage].jobs.map((job) => (
                  <Role
                    key={job.company}
                    job={job}
                    open={open === job.company}
                    onToggle={() => setOpen((cur) => (cur === job.company ? null : job.company))}
                  />
                ))}
              </ul>
            </motion.article>
          )}
        </AnimatePresence>

        {/* Línea temporal: el cansancio venía de no poder adelantar */}
        <nav className={styles.timeline} aria-label={tr(T.act6.jumpTo)}>
          {groups.map((group, i) => (
            <button
              key={group.name}
              type="button"
              className={styles.stop}
              data-active={i === stage || undefined}
              onClick={() => jumpTo(i)}
            >
              <span className={styles.stopDot} aria-hidden />
              <span className={styles.stopLabel}>{group.range}</span>
            </button>
          ))}
        </nav>

        <TimeMeter state={state} />
      </div>
    </section>
  )
}
