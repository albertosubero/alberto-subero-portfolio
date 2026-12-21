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
 * No es al final: el vídeo deja de moverse mucho antes. Comparando sus 96
 * fotogramas uno a uno, el cambio sube hasta 8,3 en el 40 y cae a 0,3 del 85
 * en adelante, que ya es solo grano. La cámara se para sobre el 72, y el 76
 * es casi idéntico al último (diferencia media de 1,5 sobre 255). Esperar al
 * final obligaba a seguir deslizando sin que se moviera nada.
 */
const END = 0.8
/**
 * Espera a que el zoom se pare de verdad.
 *
 * El componente suaviza la cámara, así que al llegar al final del scroll
 * todavía le queda camino: con un tiempo fijo, un scroll rápido disparaba la
 * despedida con el monitor aún lejos. En lugar de adivinar, se mira el propio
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
  let timer = 0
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
    timer = window.setTimeout(check, 70)
  }
  timer = window.setTimeout(check, 70)
  return () => clearTimeout(timer)
}

/** El vídeo de transición: del escritorio al editor, con su propio sonido. */
const CLIP = '/transicion.mp4'
/**
 * Dónde se engancha dentro del vídeo.
 *
 * Su vídeo recorre el viaje entero, desde el plano abierto del escritorio.
 * Pero a estas alturas el visitante ya ha hecho ese camino deslizando, así
 * que empieza por donde su encuadre se parece al punto en que la escena se
 * detiene: el monitor centrado, con la peana y la mesa debajo.
 */
const CLIP_START = 1.9
/** Cuánto antes del final se monta el editor, para que el relevo no se vea. */
const LEAD_OUT = 0.26

let clip: HTMLVideoElement | null = null

/**
 * Prepara el vídeo en cuanto se entra en la escena, no en el momento del
 * cambio: así llega descargado y colocado en su fotograma de salida. Al pedir
 * `currentTime` el navegador solo baja desde ahí, no el vídeo entero.
 */
function prepareClip(): HTMLVideoElement {
  if (clip) return clip
  const el = document.createElement('video')
  el.src = CLIP
  el.preload = 'auto'
  el.playsInline = true
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    zIndex: '9999',
    opacity: '0',
    pointerEvents: 'none',
    background: '#0b0714',
  })
  el.addEventListener('loadedmetadata', () => { el.currentTime = CLIP_START }, { once: true })
  clip = el
  return el
}

/**
 * Despide la escena con el vídeo de transición.
 *
 * Debajo queda congelado el último fotograma del zoom, para que no haya hueco
 * mientras el vídeo aparece. El editor se monta un poco antes del final: los
 * últimos fotogramas del vídeo ya son el editor, así que el relevo no se ve.
 */
function handOff(scene: HTMLElement, started: () => void) {
  const stage = scene.shadowRoot?.querySelector('#stage')
  const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
  const film = clip
  if (!stage || !zoom || !film) return started()

  const rect = stage.getBoundingClientRect()
  const frozen = document.createElement('canvas')
  frozen.width = zoom.width
  frozen.height = zoom.height
  try {
    frozen.getContext('2d')?.drawImage(zoom, 0, 0)
    Object.assign(frozen.style, {
      position: 'fixed',
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      zIndex: '9998',
      pointerEvents: 'none',
    })
    document.body.append(frozen)
  } catch { /* sin fotograma que congelar: el vídeo entra igual */ }

  // La escena se calla antes de que empiece el vídeo, para no solaparse.
  const ambient = video(scene)
  if (ambient) {
    scene.dataset.muted = ambient.muted ? '1' : '0'
    ambient.muted = true
    ambient.pause()
  }

  document.body.append(film)
  if (Math.abs(film.currentTime - CLIP_START) > 0.3) film.currentTime = CLIP_START

  let handed = false
  const hand = () => {
    if (handed) return
    handed = true
    started()
  }

  const finish = () => {
    hand()
    film.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).onfinish =
      () => {
        film.pause()
        film.remove()
        frozen.remove()
      }
  }

  const watch = () => {
    if (!film.duration || film.currentTime < film.duration - LEAD_OUT) {
      if (!film.ended) requestAnimationFrame(watch)
      else finish()
      return
    }
    finish()
  }

  const go = () => {
    film.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out', fill: 'forwards' })
    requestAnimationFrame(watch)
  }

  // Con sonido si el navegador deja; si no, mudo, pero que se vea.
  film
    .play()
    .then(go)
    .catch(() => {
      film.muted = true
      film.play().then(go).catch(hand)
    })
}

export function Escritorio({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    loadComponent()
    // El vídeo de transición se va descargando desde ya, para que al final
    // del zoom esté listo y no haya que esperarlo.
    prepareClip()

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
      const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
      const launch = () => handOff(scene, onDone)
      if (zoom) whenStill(zoom, launch)
      else timer = window.setTimeout(launch, 300)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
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
