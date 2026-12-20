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
/** Lo que dura el acercamiento final hasta el editor. */
const HANDOFF_MS = 820

/**
 * Despide la escena sin corte: copia el último fotograma del zoom a una capa
 * propia, encima de todo, y la sigue acercando mientras el editor aparece
 * debajo. Se cuelga del body, fuera de React, para sobrevivir al cambio de
 * pantalla, y se borra sola al terminar.
 */
function handOff(scene: Element) {
  const stage = scene.shadowRoot?.querySelector('#stage')
  const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
  if (!stage || !zoom) return

  const rect = stage.getBoundingClientRect()
  if (rect.width < 1 || rect.height < 1) return

  const layer = document.createElement('canvas')
  layer.width = zoom.width
  layer.height = zoom.height
  const ctx = layer.getContext('2d')
  if (!ctx) return
  try {
    ctx.drawImage(zoom, 0, 0)
  } catch {
    return
  }

  Object.assign(layer.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    zIndex: '9999',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  })
  document.body.append(layer)

  // Sigue el mismo viaje: hacia el centro de la ventana y más cerca, hasta
  // pasarse de largo, que es cuando el editor ya está entero debajo.
  const grow = Math.max(innerWidth / rect.width, innerHeight / rect.height) * 1.12
  const dx = innerWidth / 2 - (rect.left + rect.width / 2)
  const dy = innerHeight / 2 - (rect.top + rect.height / 2)

  const anim = layer.animate(
    [
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
      { opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(${grow})`, opacity: 0 },
    ],
    { duration: HANDOFF_MS, easing: 'cubic-bezier(.45,0,.75,1)', fill: 'forwards' },
  )
  anim.onfinish = () => layer.remove()
  anim.oncancel = () => layer.remove()
}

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
      timer = window.setTimeout(() => {
        handOff(scene)
        onDone()
      }, SETTLE_MS)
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
