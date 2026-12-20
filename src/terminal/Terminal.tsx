/**
 * La terminal.
 *
 * Fase 1: todo lo que responde sale del CV en local (`engine.ts` para los
 * comandos, `search.ts` para las preguntas libres). El único punto que tendrá
 * que cambiar cuando exista el Worker con el modelo detrás está marcado abajo
 * con AQUÍ VA LA IA: el resto de la pantalla no se entera de dónde viene el
 * texto, así que la caída a respuestas locales será gratis.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

import { hrefForLang, useLang, usePick } from '../i18n'
import { commands, completions, help, matchCommand } from './engine'
import { searchCv } from './search'
import styles from './Terminal.module.css'

import type { Lang } from '../i18n'
import type { Line } from './engine'

/** Milisegundos entre línea y línea al escupir una respuesta. */
const REVEAL_MS = 38

const T = {
  boot: {
    es: `albertosubero.dev · terminal v1 — respondiendo en local desde el CV`,
    en: `albertosubero.dev · terminal v1 — answering locally from the CV`,
  },
  greeting: {
    es: `Hola. Pregúntame lo que quieras sobre Alberto: su experiencia, su stack o cómo contactarle.`,
    en: `Hi. Ask me anything about Alberto: his experience, his stack or how to reach him.`,
  },
  hint: {
    es: `Escribe /help para ver los comandos, o pulsa uno de abajo.`,
    en: `Type /help to see the commands, or press one below.`,
  },
  unknown: {
    es: `No tengo eso en el CV. Prueba /help para ver de qué sé hablar.`,
    en: `That is not in the CV. Try /help to see what I can talk about.`,
  },
  label: { es: 'Terminal del CV', en: 'CV terminal' },
  placeholder: { es: 'escribe una pregunta…', en: 'type a question…' },
  send: { es: 'Enviar', en: 'Send' },
  mode: { es: 'LOCAL', en: 'LOCAL' },
}

type Props = {
  /** Sin barra de título ni caja propia: la pone quien la aloja. */
  bare?: boolean
  /** 'ide' la repinta con los colores del editor. */
  theme?: 'crt' | 'ide'
}

export function Terminal({ bare, theme = 'crt' }: Props = {}) {
  const tr = usePick()
  const lang = useLang()
  const reduceMotion = useReducedMotion()

  const [lines, setLines] = useState<Line[]>([])
  const [queue, setQueue] = useState<Line[]>([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(-1)

  const booted = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const emit = useCallback(
    (next: Line[]) => {
      if (reduceMotion) setLines((current) => [...current, ...next])
      else setQueue((current) => [...current, ...next])
    },
    [reduceMotion],
  )

  // El saludo de arranque entra por la misma cola que todo lo demás, así que
  // se escribe solo, como si la máquina acabase de despertar.
  useEffect(() => {
    // StrictMode monta dos veces en desarrollo y el saludo salía duplicado.
    if (booted.current) return
    booted.current = true
    emit([
      { kind: 'dim', text: tr(T.boot) },
      { kind: 'gap' },
      { kind: 'out', text: tr(T.greeting) },
      { kind: 'dim', text: tr(T.hint) },
    ])
    // Solo al montar: el idioma no cambia sin recargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Una línea cada REVEAL_MS. Es lo que hace que parezca una terminal viva y
  // no un bloque de texto que aparece de golpe.
  useEffect(() => {
    if (queue.length === 0) return
    const id = setTimeout(() => {
      setLines((current) => [...current, queue[0]!])
      setQueue((current) => current.slice(1))
    }, REVEAL_MS)
    return () => clearTimeout(id)
  }, [queue])

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [lines])

  const run = useCallback(
    (raw: string) => {
      const text = raw.trim()
      if (!text) return

      setHistory((current) => [text, ...current.filter((item) => item !== text)].slice(0, 40))
      setCursor(-1)
      setInput('')

      const key = text.toLowerCase().split(/\s+/)[0] ?? ''

      if (key === '/clear' || key === '/limpiar') {
        setQueue([])
        setLines([])
        return
      }

      // El idioma vive en la URL, así que cambiarlo es navegar.
      if (key === '/es' || key === '/en') {
        location.href = hrefForLang(key.slice(1) as Lang)
        return
      }

      emit([{ kind: 'gap' }, { kind: 'in', text }])

      if (key === '/help' || key === '/ayuda' || key === '/?') {
        emit(help(lang))
        return
      }

      const command = matchCommand(text)
      if (command) {
        emit(command.run(lang))
        return
      }

      if (key.startsWith('/')) {
        emit([{ kind: 'err', text: tr(T.unknown) }])
        return
      }

      // AQUÍ VA LA IA (fase 2): la llamada al Worker sustituye a esta línea, y
      // `searchCv` se queda como respuesta de emergencia si la petición falla.
      const found = searchCv(text, lang)
      emit(found ?? [{ kind: 'err', text: tr(T.unknown) }])
    },
    [emit, lang, tr],
  )

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      const next = Math.min(cursor + 1, history.length - 1)
      if (next >= 0) {
        setCursor(next)
        setInput(history[next] ?? '')
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = cursor - 1
      setCursor(next)
      setInput(next < 0 ? '' : (history[next] ?? ''))
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      if (!input.startsWith('/')) return
      const matches = completions(lang).filter((name) => name.startsWith(input.toLowerCase()))
      if (matches.length === 1) setInput(matches[0]!)
      else if (matches.length > 1) emit([{ kind: 'dim', text: matches.join('  ') }])
    }
  }

  return (
    <section
      className={styles.root}
      data-theme={theme}
      data-bare={bare || undefined}
      aria-label={tr(T.label)}
      onClick={() => inputRef.current?.focus()}
    >
      {!bare && (
        <header className={styles.bar}>
          <span className={styles.dots} aria-hidden>
            <i /><i /><i />
          </span>
          <span className={styles.title}>guest@albertosubero.dev</span>
          <span className={styles.mode}>{tr(T.mode)}</span>
        </header>
      )}

      <div className={styles.screen} ref={scrollRef}>
        <output className={styles.log} aria-live="polite">
          {lines.map((line, index) => (
            <Row key={index} line={line} />
          ))}
        </output>

        <form
          className={styles.prompt}
          onSubmit={(event) => {
            event.preventDefault()
            run(input)
          }}
        >
          <span className={styles.caret} aria-hidden>
            guest@albertosubero.dev:~$
          </span>
          <input
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={tr(T.placeholder)}
            aria-label={tr(T.placeholder)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button type="submit" className="sr-only">
            {tr(T.send)}
          </button>
        </form>
      </div>

      <nav className={styles.chips} aria-label="comandos">
        {commands.map((command) => (
          <button key={command.aliases[0]} type="button" onClick={() => run(tr(command.name))}>
            {tr(command.name)}
          </button>
        ))}
      </nav>
    </section>
  )
}

function Row({ line }: { line: Line }) {
  switch (line.kind) {
    case 'gap':
      return <div className={styles.gap} aria-hidden />
    case 'in':
      return (
        <div className={styles.in}>
          <span aria-hidden>guest@albertosubero.dev:~$ </span>
          {line.text}
        </div>
      )
    case 'head':
      return <div className={styles.head}>{line.text}</div>
    case 'dim':
      return <div className={styles.dim}>{line.text}</div>
    case 'err':
      return <div className={styles.err}>{line.text}</div>
    case 'link':
      return (
        <div className={styles.linkRow}>
          <a
            className={styles.link}
            href={line.href}
            target={line.href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noreferrer"
          >
            {line.text}
          </a>
        </div>
      )
    case 'tags':
      return (
        <div className={styles.tags}>
          {line.items.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      )
    default:
      return <div className={styles.out}>{line.text}</div>
  }
}
