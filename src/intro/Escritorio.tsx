/**
 * La escena del escritorio como entrada a la web.
 *
 * El componente va tal cual viene en `public/escritorio`: su archivo no se
 * toca. Es un Web Component con su CSS aislado, así que basta con cargarlo y
 * colocar la etiqueta. Se crea a mano en vez de escribirla en JSX para no
 * tener que enseñarle a TypeScript una etiqueta que no conoce.
 *
 * No emite ningún evento al terminar el zoom, así que el final se detecta
 * desde fuera con la misma cuenta que usa él por dentro: su altura menos la
 * ventana es el recorrido, y su borde superior dice cuánto se ha recorrido.
 */

import { useEffect, useRef } from 'react'

const SRC = '/escritorio/escritorio-interactivo.js'

/**
 * Se carga con una etiqueta de script, no con `import()`: el archivo vive en
 * /public y Vite se niega a importarlo desde el código, porque esa carpeta se
 * copia tal cual sin pasar por el empaquetador. Es la forma que documenta su
 * propio README para HTML plano.
 */
function loadComponent() {
  if (customElements.get('escritorio-interactivo')) return
  if (document.querySelector(`script[src="${SRC}"]`)) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = SRC
  document.head.append(script)
}

/** A partir de aquí se da el recorrido por terminado. */
const END = 0.995
/** El zoom va suavizado y alcanza el último fotograma algo después del scroll. */
const SETTLE_MS = 420

export function Escritorio({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    loadComponent()

    const scene = document.createElement('escritorio-interactivo')
    host.append(scene)

    let raf = 0
    let timer = 0
    let done = false

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (done) return
      const rect = scene.getBoundingClientRect()
      const range = rect.height - window.innerHeight
      if (range <= 0) return
      if (-rect.top / range < END) return
      done = true
      timer = window.setTimeout(onDone, SETTLE_MS)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      scene.remove()
    }
  }, [onDone])

  return <div ref={hostRef} />
}
