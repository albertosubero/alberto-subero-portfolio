/**
 * El marco del CRT, que recoge el testigo del zoom de la píldora.
 *
 * No es una imagen ni three.js: es el mismo plástico beige del modelo 3D
 * (`BEIGE` en RetroComputer) dibujado en CSS, con su LED de encendido. La web
 * entera ocurre dentro del tubo, que es el único que hace scroll.
 *
 * Para que el traspaso no se note, el marco no aparece ya montado: arranca
 * exactamente del rectángulo y del grosor de bisel en que la cámara dejó la
 * carcasa, y desde ahí crece hasta llenar la ventana mientras el plástico
 * adelgaza. Las medidas de salida salen de `three/crt.ts`, que es la misma
 * fuente que usa el zoom.
 */

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'

import { monitorRectPx } from '../three/crt'
import { RainBackdrop } from './RainBackdrop'
import styles from './Monitor.module.css'

/** Lo que tarda el plástico en adelgazar. Debe coincidir con el CSS. */
const OPEN_MS = 620

/** Grosor del bisel del modelo 3D, en fracción de la carcasa. */
const BEZEL = { x: 0.116, top: 0.1, bottom: 0.193 }

function openingStyle(): CSSProperties {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const rect = monitorRectPx(vw, vh)
  return {
    '--desk-x': `${Math.max(0, (vw - rect.width) / 2)}px`,
    '--desk-y': `${Math.max(0, (vh - rect.height) / 2)}px`,
    '--bezel-x': `${rect.width * BEZEL.x}px`,
    '--bezel-top': `${rect.height * BEZEL.top}px`,
    '--bezel-bottom': `${rect.height * BEZEL.bottom}px`,
  } as CSSProperties
}

export function Monitor({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  // Dos tiempos: `open` lanza la apertura del plástico, `ready` enciende la
  // pantalla cuando ha terminado. Separarlos deja el contenido fuera del
  // árbol de maquetación mientras el marco se mueve, que es lo que costaba
  // fotogramas: reajustar la página entera en cada uno.
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const opening = useMemo(() => (reduceMotion ? undefined : openingStyle()), [reduceMotion])

  useEffect(() => {
    if (reduceMotion) {
      setOpen(true)
      setReady(true)
      return
    }
    // Un respiro para que el navegador pinte el estado de partida; sin él la
    // transición no tiene de dónde salir y el marco aparece ya abierto.
    const start = setTimeout(() => setOpen(true), 40)
    const done = setTimeout(() => setReady(true), 40 + OPEN_MS)
    return () => {
      clearTimeout(start)
      clearTimeout(done)
    }
  }, [reduceMotion])

  return (
    <div className={styles.desk} style={open ? undefined : opening} data-open={open || undefined}
      data-ready={ready || undefined}>
      <div className={styles.monitor}>
        <div className={styles.tube}>
          <RainBackdrop />
          <div className={styles.glass}>{children}</div>
          <span className={styles.scanlines} aria-hidden />
          <span className={styles.vignette} aria-hidden />
        </div>
        <span className={styles.led} aria-hidden />
      </div>
    </div>
  )
}
