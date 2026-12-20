/**
 * Un archivo abierto en el editor: números de línea en el margen y, donde
 * hace falta, plegado.
 *
 * La numeración se asigna sobre todas las líneas y después se ocultan las
 * plegadas, igual que en un editor de verdad: al cerrar un bloque los números
 * saltan en lugar de renumerarse.
 *
 * El control de plegado es el titular entero, no solo la flecha del margen:
 * en VS Code se pliega desde la flecha porque ya sabes que está ahí, pero
 * aquí quien llega no lo sabe y hay que dejárselo a mano.
 */

import type { ReactNode } from 'react'

import styles from './Ide.module.css'

export type Line = {
  node?: ReactNode
  /** Si la línea abre un bloque plegable. */
  fold?: { open: boolean; onToggle: () => void; summary: string }
  /** Línea escondida por un bloque plegado. */
  hidden?: boolean
}

/** Atajo para una línea en blanco. */
export const blank: Line = {}

export function CodeFile({ lines }: { lines: Line[] }) {
  return (
    <div className={styles.code}>
      {lines.map((line, index) =>
        line.hidden ? null : (
          <div className={styles.row} key={index}>
            <span className={styles.lineNo}>
              <span className={styles.no}>{index + 1}</span>
              <span className={styles.arrow} aria-hidden>
                {line.fold ? (line.fold.open ? '⌄' : '›') : ''}
              </span>
            </span>
            <span className={styles.lineBody}>
              {line.fold ? (
                <button
                  type="button"
                  className={styles.foldHead}
                  onClick={line.fold.onToggle}
                  aria-expanded={line.fold.open}
                >
                  {line.node}
                  {!line.fold.open && <span className={styles.folded}>⋯</span>}
                </button>
              ) : (
                line.node
              )}
            </span>
          </div>
        ),
      )}
    </div>
  )
}
