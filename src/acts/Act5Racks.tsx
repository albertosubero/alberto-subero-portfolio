import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { racks, type Rack } from '../content/stack'
import styles from './Act5Racks.module.css'
import { usePick } from '../i18n'
import { T } from '../i18n/strings'

// El pasillo ya no se recorre con el scroll: las seis estanterías están siempre
// ahí, en tres filas de profundidad, y la elegida se adelanta hasta la cámara.
const DEPTH = 460
const FRONT = 300
const PUSH = 340
const EVERY = 6000

type Phase = 'idle' | 'in' | 'out'

function useViewportWidth() {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width
}

function RackShelf({
  rack,
  index,
  active,
  lead,
  corridor,
  front,
}: {
  rack: Rack
  index: number
  active: number
  lead: number
  corridor: number
  front: number
}) {
  const tr = usePick()
  const side = index % 2 === 0 ? -1 : 1
  const row = Math.floor(index / 2)
  const isFront = active === index

  // Cada estantería tiene su hueco en el pasillo; la elegida se gira de frente
  // y avanza, y las demás retroceden y se desenfocan.
  const target = isFront
    ? { x: 0, z: front, rotateY: 0, opacity: 1, filter: 'blur(0px)' }
    : {
        x: side * corridor,
        z: -row * DEPTH - PUSH,
        rotateY: side * -34,
        opacity: 0.22,
        filter: 'blur(3px)',
      }

  return (
    <motion.section
      className={styles.rack}
      data-front={isFront || undefined}
      style={{ zIndex: index === lead ? 10 : 6 - row }}
      // Sin `initial` arrancaría en el hueco y saltaría a su sitio al montar
      initial={target}
      animate={target}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      aria-label={tr(rack.name)}
    >
      <header className={styles.plate}>
        <span>rack {String(index + 1).padStart(2, '0')}</span>
        <h3>{tr(rack.name)}</h3>
      </header>
      <ul className={styles.items}>
        {rack.items.map((item) => (
          <li key={item}>
            <i aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </motion.section>
  )
}

export function Act5Racks() {
  const tr = usePick()
  const ref = useRef<HTMLElement>(null)
  const vw = useViewportWidth()
  const reduceMotion = useReducedMotion()
  const narrow = vw < 760

  // Arranca con la primera ya al frente: si empezara con el pasillo en reposo,
  // al primer turno las seis se moverían a la vez y eso es el salto raro.
  const [active, setActive] = useState(0)
  const [turn, setTurn] = useState(0)
  // La que acaba de estar al frente sigue delante mientras vuelve a su hueco,
  // para que no se meta detrás de otra a mitad de vuelo.
  const [lead, setLead] = useState(0)
  useEffect(() => setLead(active), [active])

  // La sección es sticky, así que no sirve `useInView`: entrada y salida son dos
  // umbrales de avance, una vez cada uno, no una interpolación con el scroll.
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // Dos señales distintas. La entrada la marca la visibilidad de la sección, no
  // el avance del sticky: si esperas a que esté anclada ves un instante en blanco
  // y el pasillo aparece de golpe. La salida sí es un umbral de avance.
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useMotionValueEvent(p, 'change', (v) => setLeaving(v > 0.82))
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '10% 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  const phase: Phase = leaving ? 'out' : visible ? 'in' : 'idle'

  // Se van pasando solas cada 6 s. El temporizador se reengancha a `active` y a
  // `turn`, así que un clic no lo detiene: lo reinicia desde la elegida.
  useEffect(() => {
    if (phase !== 'in' || reduceMotion) return
    const id = setTimeout(() => setActive((a) => (a + 1) % racks.length), EVERY)
    return () => clearTimeout(id)
  }, [phase, active, turn, reduceMotion])

  const corridor = narrow ? vw * 0.17 : Math.min(vw * 0.25, 390)
  // En móvil la pantalla es estrecha: la elegida se adelanta menos para no tapar el selector
  const front = narrow ? 110 : FRONT
  const choose = (i: number) => {
    setActive(i)
    setTurn((t) => t + 1)
  }

  const scene =
    phase === 'in'
      ? { z: 0, opacity: 1 }
      : phase === 'out'
        ? { z: 620, opacity: 0 }
        : { z: -1500, opacity: 0 }

  return (
    <section ref={ref} className={styles.root} data-act="05" data-hud="light" aria-labelledby="act5-title">
      <div className={styles.sticky}>
        <motion.div
          className={styles.scene}
          initial={false}
          animate={reduceMotion ? { z: 0, opacity: 1 } : scene}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={styles.floor} aria-hidden />
          {racks.map((rack, i) => (
            <RackShelf
              key={rack.name.es}
              rack={rack}
              index={i}
              active={active}
              lead={lead}
              corridor={corridor}
              front={front}
            />
          ))}

          {/* Zonas de clic ancladas al hueco de cada estantería. La estantería se
              mueve y se iría de debajo del cursor; estas no. */}
          {racks.map((rack, i) => {
            const side = i % 2 === 0 ? -1 : 1
            const row = Math.floor(i / 2)
            return (
              <div
                key={`zona-${rack.name.es}`}
                className={styles.hotspot}
                style={{
                  zIndex: 20 - row,
                  transform: `translate3d(${side * corridor}px, 0px, ${-row * DEPTH}px) rotateY(${side * -34}deg)`,
                }}
                onClick={() => choose(i)}
                aria-hidden
              />
            )
          })}
        </motion.div>

        <div className={styles.fog} aria-hidden />

        <div className={styles.intro}>
          <p className={styles.kicker}>{tr(T.act5.kicker)}</p>
          <h2 id="act5-title" className={styles.title}>
            {tr(T.act5.question)}
            <br />
            <span>{tr(T.act5.technology)}</span>
          </h2>
        </div>

        <div className={styles.bar}>
          <ul className={styles.picker}>
            {racks.map((rack, i) => (
              <li key={rack.name.es}>
                <button type="button" aria-pressed={active === i} onClick={() => choose(i)}>
                  <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  {tr(rack.name)}
                  {/* La `key` reinicia la cuenta atrás, también al pulsar la ya elegida */}
                  {active === i && phase === 'in' && !reduceMotion && (
                    <i key={`${active}-${turn}`} className={styles.countdown} aria-hidden />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.closing}>
            <p className={styles.outroText}>
              {tr(T.act5.everyTool)} <span>{tr(T.act5.inItsPlace)}</span>
            </p>
            <p className={styles.kicker}>{tr(T.act5.nextKicker)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
