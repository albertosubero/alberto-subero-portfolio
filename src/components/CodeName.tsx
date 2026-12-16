import { useEffect, useRef, type PointerEvent } from 'react'
import { motion, useReducedMotion, type MotionValue, useTransform } from 'framer-motion'
import { GLYPHS } from '../three/glyphAtlas'
import styles from './CodeName.module.css'

// Alcance del efecto alrededor del cursor, como fracción del ancho de pantalla
const REACH = 0.12
// Suavizado por frame hacia la influencia objetivo (0..1)
const EASE = 0.16
// Probabilidad por frame de que una letra muy cercana cambie de glifo
const FLICKER = 0.1

type Props = {
  text: string
  /** Relieve 3D y giro por letra al pasar el cursor. */
  depth?: boolean
  /** Las letras entran una a una al montar. */
  reveal?: boolean
  /** Progreso 0..1 que hace salir las letras escalonadas (p. ej. el scroll). */
  exit?: MotionValue<number>
}

/**
 * Nombre gigante: las letras cercanas al cursor se levantan y se convierten en
 * código.
 *
 * Dos capas a propósito. La exterior la anima Framer (entrada y salida) y la
 * interior la mueve el bucle de rAF (cursor). Si compartieran elemento se
 * pelearían por la misma propiedad `transform` y una pisaría a la otra.
 */
export function CodeName({ text, depth = false, reveal = false, exit }: Props) {
  const letters = useRef<(HTMLSpanElement | null)[]>([])
  const pointerX = useRef<number | null>(null)
  const influence = useRef<number[]>([])
  const frame = useRef(0)
  const reduceMotion = useReducedMotion()
  const chars = Array.from(text)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // Bucle que corre mientras el cursor está encima o alguna letra sigue volviendo a su sitio.
  // La letra original nunca se sustituye (su ancho no cambia y el nombre no se desplaza):
  // el glifo se pinta encima con ::after a partir de data-glyph.
  const tick = () => {
    const x = pointerX.current
    let moving = x !== null
    letters.current.forEach((el, i) => {
      if (!el || chars[i] === ' ') return
      let target = 0
      if (x !== null) {
        const rect = el.getBoundingClientRect()
        target = Math.max(0, 1 - Math.abs(x - (rect.left + rect.width / 2)) / (window.innerWidth * REACH))
      }
      const current = influence.current[i] ?? 0
      const next = current + (target - current) * EASE
      influence.current[i] = Math.abs(next) < 0.001 ? 0 : next
      if (influence.current[i] > 0) moving = true

      const k = influence.current[i]
      // Con relieve la letra además se inclina y se acerca: la profundidad se lee al moverse
      el.style.transform = k
        ? depth
          ? `translateY(${-k * 10}%) translateZ(${k * 46}px) rotateX(${k * 16}deg) scaleY(${1 + k * 0.16})`
          : `translateY(${-k * 10}%) scaleY(${1 + k * 0.22})`
        : ''
      el.style.color = k > 0.02 ? `color-mix(in srgb, var(--green) ${Math.round(k * 100)}%, var(--white))` : ''

      if (k > 0.6) {
        if (!el.dataset.glyph || Math.random() < FLICKER) {
          el.dataset.glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
      } else if (el.dataset.glyph) {
        delete el.dataset.glyph
      }
    })
    frame.current = moving ? requestAnimationFrame(tick) : 0
  }

  const start = () => {
    if (!frame.current) frame.current = requestAnimationFrame(tick)
  }

  const onMove = (e: PointerEvent) => {
    if (reduceMotion) return
    pointerX.current = e.clientX
    start()
  }

  return (
    <p
      className={styles.root}
      data-depth={depth || undefined}
      aria-label={text}
      onPointerMove={onMove}
      onPointerLeave={() => {
        pointerX.current = null
        start()
      }}
    >
      {chars.map((c, i) => (
        <Letter
          key={i}
          char={c}
          index={i}
          total={chars.length}
          reveal={reveal && !reduceMotion}
          exit={exit}
          innerRef={(el) => {
            letters.current[i] = el
          }}
        />
      ))}
    </p>
  )
}

function Letter({
  char,
  index,
  total,
  reveal,
  exit,
  innerRef,
}: {
  char: string
  index: number
  total: number
  reveal: boolean
  exit?: MotionValue<number>
  innerRef: (el: HTMLSpanElement | null) => void
}) {
  // Cada letra sale en su propio tramo del progreso: de ahí el escalonado
  const from = (index / total) * 0.55
  const to = from + 0.45
  const zero = useTransform(() => 0)
  const exitOpacity = useTransform(exit ?? zero, [from, to], [1, 0], { clamp: true })
  const exitRotate = useTransform(exit ?? zero, [from, to], [0, -82], { clamp: true })
  const exitY = useTransform(exit ?? zero, [from, to], [0, -46], { clamp: true })

  if (char === ' ') return <span className={styles.space} aria-hidden />

  return (
    <motion.span
      className={styles.letter}
      aria-hidden
      style={exit ? { opacity: exitOpacity, rotateX: exitRotate, y: exitY } : undefined}
      initial={reveal ? { opacity: 0, rotateX: 88, y: 34 } : false}
      animate={reveal ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
      transition={{ duration: 0.75, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className={styles.glyph} ref={innerRef}>
        {char}
      </span>
    </motion.span>
  )
}
