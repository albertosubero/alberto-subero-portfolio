/**
 * La escena del escritorio como entrada a la web.
 *
 * El componente va tal cual viene en `public/escritorio`: su archivo no se
 * toca. Es un Web Component con su CSS aislado, así que basta con cargarlo y
 * colocar la etiqueta.
 *
 * Su zoom termina ya dentro del editor, de modo que aquí no hace falta
 * ninguna transición: solo saber cuándo ha llegado al final para montar el
 * editor de verdad. Como el último fotograma es ese mismo editor, el relevo
 * no se ve.
 */

import { useEffect, useRef } from 'react'

const SRC = '/escritorio/escritorio-interactivo.js'

/**
 * Una sola escena para toda la sesión.
 *
 * El componente no trae `disconnectedCallback`: al quitarlo del DOM su vídeo
 * se queda sonando y su bucle sigue vivo, así que crear uno nuevo en cada
 * visita iba apilando audios. Su `connectedCallback` empieza con
 * `if (this.shadowRoot) return`, de modo que volver a engancharlo no lo
 * reinicializa: se reutiliza el mismo y se guarda la referencia al soltarlo.
 */
let instance: HTMLElement | null = null

function scenery(): HTMLElement {
  instance ??= document.createElement('escritorio-interactivo')
  return instance
}

/** El vídeo de fondo, que es el que hay que callar al salir. */
function video(scene: Element): HTMLVideoElement | null {
  return scene.shadowRoot?.querySelector('video') ?? null
}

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

/**
 * En qué punto del recorrido se da por terminado el zoom.
 *
 * No es justo al final: comparando sus 96 fotogramas uno a uno, el último con
 * movimiento real es el 82 y del 88 en adelante el cambio es 0,18, que ya es
 * solo grano. Esperar al final obligaría a seguir deslizando sin que se
 * moviera nada.
 */
const END = 0.92

/**
 * Espera a que el zoom se pare de verdad.
 *
 * El componente suaviza la cámara, así que al llegar al final del scroll
 * todavía le queda camino: con un tiempo fijo, un scroll rápido cambiaba de
 * pantalla con el zoom aún a medias. En lugar de adivinar, se mira el propio
 * lienzo reducido a 16 × 9 y se espera a que dos muestras seguidas salgan
 * iguales. Con tope, por si acaso.
 */
function whenStill(zoom: HTMLCanvasElement, go: () => void) {
  const probe = document.createElement('canvas')
  probe.width = 16
  probe.height = 9
  const pctx = probe.getContext('2d', { willReadFrequently: true })
  if (!pctx) return go()

  let previous = ''
  let tries = 0
  const check = () => {
    let sample = ''
    try {
      pctx.drawImage(zoom, 0, 0, 16, 9)
      sample = pctx.getImageData(0, 0, 16, 9).data.join(',')
    } catch {
      return go()
    }
    if ((sample === previous && previous !== '') || ++tries > 22) return go()
    previous = sample
    window.setTimeout(check, 70)
  }
  window.setTimeout(check, 70)
}

/** Lo que dura el asentamiento final. */
const SETTLE_MS = 420
/** Cuánto sigue acercándose el fotograma mientras se desvanece. */
const DRIFT = 1.04

/**
 * El relevo entre el último fotograma y el editor.
 *
 * Los dos son la misma imagen, así que no hace falta viaje: hace falta que no
 * se note el corte. El fotograma se congela cubriendo la ventana entera
 * —no solo la caja de la escena, que va apaisada y dejaría ver el editor
 * asomando por los lados— y se funde mientras sigue acercándose un pelo, con
 * una curva que frena. El editor hace el mismo gesto por debajo. Leído de
 * corrido es la cámara posándose, no un cambio de pantalla.
 */
function handOff(scene: Element, started: () => void) {
  const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
  if (!zoom || matchMedia('(prefers-reduced-motion: reduce)').matches) return started()

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const layer = document.createElement('canvas')
  layer.width = Math.round(window.innerWidth * dpr)
  layer.height = Math.round(window.innerHeight * dpr)
  const ctx = layer.getContext('2d')
  if (!ctx) return started()

  // Se dibuja cubriendo, como object-fit: cover, para que llene la ventana.
  const cover = Math.max(layer.width / zoom.width, layer.height / zoom.height)
  const w = zoom.width * cover
  const h = zoom.height * cover
  try {
    ctx.drawImage(zoom, (layer.width - w) / 2, (layer.height - h) / 2, w, h)
  } catch {
    return started()
  }

  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    zIndex: '9999',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  })
  document.body.append(layer)

  const fade = layer.animate(
    [
      { transform: 'scale(1)', opacity: 1 },
      { transform: `scale(${DRIFT})`, opacity: 0 },
    ],
    { duration: SETTLE_MS, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' },
  )
  // El editor se monta cuando el fundido ya corre: montarlo antes le robaba
  // el primer fotograma y la capa se quedaba un instante quieta.
  void fade.ready.then(started).catch(started)
  fade.onfinish = () => layer.remove()
  fade.oncancel = () => layer.remove()
}

export function Escritorio({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    loadComponent()

    const scene = scenery()
    host.append(scene)

    // Al volver, el vídeo estaba pausado y mudo: se recupera como estaba, y
    // solo si ya se había pasado la puerta de entrada.
    const back = video(scene)
    if (back && !scene.shadowRoot?.querySelector('#gate')) {
      back.muted = scene.dataset.muted === '1'
      void back.play().catch(() => {})
    }

    let raf = 0
    let done = false

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (done) return
      const rect = scene.getBoundingClientRect()
      const range = rect.height - window.innerHeight
      if (range <= 0) return
      if (-rect.top / range < END) return
      done = true
      const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
      const land = () => handOff(scene, onDone)
      if (zoom) whenStill(zoom, land)
      else land()
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      // Se calla y se suelta, pero no se destruye: la instancia se guarda
      // para la próxima visita.
      const out = video(scene)
      if (out) {
        scene.dataset.muted = out.muted ? '1' : '0'
        out.muted = true
        out.pause()
      }
      scene.remove()
    }
  }, [onDone])

  return <div ref={hostRef} />
}
