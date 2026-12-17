/**
 * La lluvia de glifos, de vuelta como papel pintado.
 *
 * Nada que ver con la de antes: aquella era una escena de three.js que pesaba
 * cientos de kilobytes y ocupaba cinco pantallas de scroll. Esta es un canvas
 * plano detrás de todo el contenido, en verde y a muy baja opacidad.
 * Se intuye; no se mira.
 */

import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

import styles from './Monitor.module.css'

/** Katakana de media anchura y cifras, como en la película. */
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789'
const SIZE = 15
const FRAME_MS = 1000 / 24

export function RainBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let drops: number[] = []
    let columns = 0

    // Resolución de pantalla sin más: al diez por ciento de opacidad y detrás
    // del texto, duplicar píxeles para pantallas retina no se nota y cuesta.
    const resize = () => {
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
      columns = Math.ceil(canvas.width / SIZE)
      drops = Array.from({ length: columns }, () => Math.random() * -60)
      ctx.font = `${SIZE}px "Noto Sans JP", "JetBrains Mono", monospace`
      ctx.textBaseline = 'top'
    }

    // El tamaño se recalcula cuando para de cambiar, no mientras cambia.
    // `resize` reasigna el lienzo y reconstruye las columnas, y al abrirse el
    // marco del monitor eso ocurría en cada fotograma: costaba la animación.
    let settle = 0
    const observer = new ResizeObserver(() => {
      clearTimeout(settle)
      settle = setTimeout(resize, 160)
    })
    observer.observe(canvas)
    resize()

    // Sin movimiento: una sola pasada y se queda quieta.
    if (reduceMotion) {
      ctx.fillStyle = 'rgba(0, 255, 65, 0.5)'
      for (let i = 0; i < columns; i++) {
        for (let y = 0; y < canvas.height; y += SIZE) {
          if (Math.random() > 0.12) continue
          ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!, i * SIZE, y)
        }
      }
      return () => {
        clearTimeout(settle)
        observer.disconnect()
      }
    }

    let last = 0
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      if (document.hidden || now - last < FRAME_MS) return
      last = now

      // El rastro se desvanece borrando opacidad, no pintando un velo oscuro:
      // encima de un degradado, un velo acabaría formando un rectángulo plano
      // que lo aplana. Así el canvas sigue siendo transparente de verdad.
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.09)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'source-over'

      for (let i = 0; i < columns; i++) {
        const y = drops[i]! * SIZE
        if (y > 0) {
          // La cabeza de la columna va más viva que el rastro que deja
          ctx.fillStyle = 'rgba(0, 255, 65, 0.9)'
          ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!, i * SIZE, y)
        }
        // Al llegar abajo la columna no reaparece de inmediato: se reinicia con
        // una probabilidad baja, y así las columnas se desincronizan solas.
        const offScreen = drops[i]! > canvas.height / SIZE
        drops[i] = offScreen && Math.random() > 0.975 ? 0 : drops[i]! + 1
      }
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      observer.disconnect()
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className={styles.rain} aria-hidden />
}
