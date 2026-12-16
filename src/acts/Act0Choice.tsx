import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Typewriter, type TypedLine } from '../components/Typewriter'
import { Pill } from '../components/Pill'
import { useLang, usePick } from '../i18n'
import { T } from '../i18n/strings'
import styles from './Act0Choice.module.css'

export type Choice = 'red' | 'blue'

/** Las pausas son del ritmo de la escena, no del texto: valen para los dos idiomas. */
const PAUSES = [1100, 700, 1000, 500]

type Phase = 'typing' | 'choice' | 'exit'

type Props = {
  onChoose: (choice: Choice) => void
  /** Se llama al montar: permite precargar el Acto 1 mientras se lee la intro. */
  onReady?: () => void
  /** Dentro del CRT 3D: sin position:fixed ni unidades de viewport. */
  embedded?: boolean
  /** Cada carácter escrito, para que el teclado 3D lo acompañe. */
  onType?: (char: string) => void
}

export function Act0Choice({ onChoose, onReady, embedded = false, onType }: Props) {
  const reduceMotion = useReducedMotion()
  const lang = useLang()
  const tr = usePick()
  const LINES = useMemo<TypedLine[]>(
    () => T.intro.lines.map((line, i) => ({ text: line[lang], pause: PAUSES[i] })),
    [lang],
  )

  useEffect(() => {
    onReady?.()
  }, [onReady])
  const [phase, setPhase] = useState<Phase>('typing')
  const [skipped, setSkipped] = useState(false)
  const [hovered, setHovered] = useState<Choice | null>(null)
  const [chosen, setChosen] = useState<Choice | null>(null)

  const choose = (choice: Choice) => {
    if (phase === 'exit') return
    setChosen(choice)
    setPhase('exit')
  }

  // Clic o tecla durante el tecleo: mostrar todo. En la elección: R / A.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'typing') return setSkipped(true)
      if (phase !== 'choice') return
      const key = e.key.toLowerCase()
      if (key === 'r') choose('red')
      if (key === 'a' || key === 'b') choose('blue')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const exitAnimation =
    chosen === 'red'
      ? { scale: 1.6, opacity: 0, filter: 'blur(12px) brightness(2)' }
      : { opacity: 0, filter: 'brightness(4) saturate(0)' }

  return (
    <motion.section
      className={styles.root} data-embedded={embedded}
      aria-label={tr(T.intro.aria)}
      onClick={() => phase === 'typing' && setSkipped(true)}
      animate={phase === 'exit' ? exitAnimation : { opacity: 1 }}
      transition={{ duration: reduceMotion ? 0.2 : 1.1, ease: [0.7, 0, 0.84, 0] }}
      onAnimationComplete={() => phase === 'exit' && chosen && onChoose(chosen)}
    >
      <header className={styles.hud}>
        <span>albertosubero.dev</span>
        <span className={styles.signal}>
          <i /> {tr(T.intro.secure)}
        </span>
      </header>

      {/*
        Dentro del CRT no caben el terminal y las píldoras a la vez: el texto se
        retira y la elección pasa a ser un paso con la pantalla para él solo.
      */}
      <AnimatePresence>
        {(!embedded || phase === 'typing') && (
          <motion.div
            className={styles.terminal}
            exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
            transition={{ duration: reduceMotion ? 0.15 : 0.5, ease: [0.4, 0, 1, 1] }}
          >
            <Typewriter
              lines={LINES}
              onType={onType}
              instant={skipped || !!reduceMotion}
              onDone={() => setPhase((p) => (p === 'typing' ? 'choice' : p))}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase !== 'typing' && (
          <motion.div
            className={styles.pills}
            initial="hidden"
            animate="visible"
            /* Esperan a que el terminal termine de salir: se leen como dos pasos */
            variants={{ visible: { transition: { staggerChildren: 0.18, delayChildren: embedded ? 0.62 : 0.3 } } }}
          >
            {(['red', 'blue'] as const).map((color) => (
              <motion.div
                key={color}
                variants={{
                  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
                  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
                }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <Pill
                  color={color}
                  title={color === 'red' ? tr(T.intro.redTitle) : tr(T.intro.blueTitle)}
                  caption={color === 'red' ? tr(T.intro.redCaption) : tr(T.intro.blueCaption)}
                  hotkey={color === 'red' ? 'R' : lang === 'es' ? 'A' : 'B'}
                  dimmed={hovered !== null && hovered !== color}
                  onHover={(h) => setHovered(h ? color : null)}
                  onChoose={() => choose(color)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <footer className={styles.footer}>
        {phase === 'typing' ? tr(T.intro.skipHint) : tr(T.intro.chooseHint)}
      </footer>

      <div className="crt-overlay" aria-hidden />
    </motion.section>
  )
}
