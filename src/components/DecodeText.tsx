import { useEffect, useState } from 'react'

const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>/\\|'

type Props = {
  text: string
  /** Cada vez que pasa a true, el texto se "descifra" de nuevo. */
  active: boolean
  duration?: number
  className?: string
  /** Clase para los caracteres que aún no se han resuelto. */
  noiseClassName?: string
}

/**
 * Texto que se resuelve desde caracteres aleatorios, de izquierda a derecha.
 *
 * Se parte en dos trozos —lo ya resuelto y lo que todavía es ruido— para poder
 * pintarlos distinto: el ruido en verde, la palabra en hueso.
 */
export function DecodeText({ text, active, duration = 1000, className, noiseClassName }: Props) {
  const [resolved, setResolved] = useState(text.length)
  const [noise, setNoise] = useState('')

  useEffect(() => {
    if (!active) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const done = Math.floor(p * text.length)
      setResolved(done)
      setNoise(
        Array.from(text.slice(done), (c) =>
          c === ' ' ? c : NOISE[Math.floor(Math.random() * NOISE.length)],
        ).join(''),
      )
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, text, duration])

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>
        {text.slice(0, resolved)}
        {noise && <span className={noiseClassName}>{noise}</span>}
      </span>
    </span>
  )
}
