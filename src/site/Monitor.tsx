/**
 * El marco del CRT, que se queda después del zoom de la píldora.
 *
 * No es una imagen ni three.js: es el mismo plástico beige del modelo 3D
 * (`BEIGE` en RetroComputer) dibujado en CSS, con su LED de encendido. La web
 * entera ocurre dentro del tubo, que es el único que hace scroll; el marco no
 * se mueve nunca.
 */

import type { ReactNode } from 'react'

import { RainBackdrop } from './RainBackdrop'
import styles from './Monitor.module.css'

export function Monitor({ children }: { children: ReactNode }) {
  return (
    <div className={styles.desk}>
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
