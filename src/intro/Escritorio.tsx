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
/** Lo que dura el empujón final hasta el editor. */
const HANDOFF_MS = 520

const BRIDGE = '/puente-editor.webp'

/**
 * Dónde cae la pantalla del monitor dentro del último fotograma del zoom,
 * en fracción de sus 1280 × 720. El fotograma no termina en un editor a
 * pantalla completa: termina en el monitor entero, con su peana. Por eso el
 * salto directo al editor chirriaba.
 */
const SCREEN = { x: 0.2227, y: 0.1944, w: 0.5563, h: 0.5514 }

/**
 * Despide la escena sin corte.
 *
 * Tres capas que se mueven juntas: el último fotograma del zoom, una captura
 * nítida de editor colocada justo encima de la pantalla del monitor, y el
 * editor de verdad, que ya está montado debajo. La cámara sigue empujando
 * hacia el centro de esa pantalla hasta que la pantalla es la ventana; por el
 * camino la foto se desvanece y queda el editor.
 *
 * Todo cuelga del body, fuera de React, para sobrevivir al cambio de
 * pantalla, y se borra solo al terminar.
 */
function handOff(scene: Element, started: () => void) {
  const stage = scene.shadowRoot?.querySelector('#stage')
  const zoom = scene.shadowRoot?.querySelector('canvas#zoom') as HTMLCanvasElement | null
  if (!stage || !zoom) return started()

  const rect = stage.getBoundingClientRect()
  if (rect.width < 1 || rect.height < 1) return started()

  const photo = document.createElement('canvas')
  photo.width = zoom.width
  photo.height = zoom.height
  const ctx = photo.getContext('2d')
  if (!ctx) return started()
  try {
    ctx.drawImage(zoom, 0, 0)
  } catch {
    return started()
  }

  const box = document.createElement('div')
  const pct = (v: number) => `${v * 100}%`
  // El punto fijo del acercamiento es el centro de la pantalla del monitor.
  const originX = SCREEN.x + SCREEN.w / 2
  const originY = SCREEN.y + SCREEN.h / 2
  Object.assign(box.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transformOrigin: `${pct(originX)} ${pct(originY)}`,
    zIndex: '9999',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  })

  Object.assign(photo.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' })

  const bridge = document.createElement('img')
  bridge.src = BRIDGE
  bridge.alt = ''
  Object.assign(bridge.style, {
    position: 'absolute',
    left: pct(SCREEN.x),
    top: pct(SCREEN.y),
    width: pct(SCREEN.w),
    height: pct(SCREEN.h),
    opacity: '0',
  })

  box.append(photo, bridge)
  document.body.append(box)

  // Cuánto hay que acercarse para que la pantalla del monitor llene la ventana
  const grow = Math.max(innerWidth / (rect.width * SCREEN.w), innerHeight / (rect.height * SCREEN.h))
  const dx = innerWidth / 2 - (rect.left + rect.width * originX)
  const dy = innerHeight / 2 - (rect.top + rect.height * originY)

  const push = box.animate(
    [
      { transform: 'translate(0px, 0px) scale(1)' },
      { transform: `translate(${dx}px, ${dy}px) scale(${grow})` },
    ],
    { duration: HANDOFF_MS, easing: 'cubic-bezier(.25,0,.5,1)', fill: 'forwards' },
  )
  // El editor se monta cuando el empujón ya está en marcha. Montarlo antes
  // robaba el primer fotograma: la capa se quedaba quieta medio segundo y eso
  // es justo lo que se sentía lento.
  void push.ready.then(started).catch(started)
  // La pantalla se vuelve nítida enseguida: es el puente entre la foto y el editor.
  bridge.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out', fill: 'forwards' })
  // El monitor y la mesa se van quedando fuera de cuadro; se apagan por el camino.
  photo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 160, easing: 'ease-in', fill: 'forwards' })

  const out = box.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 180,
    delay: HANDOFF_MS - 170,
    easing: 'ease-in',
    fill: 'forwards',
  })
  out.onfinish = () => box.remove()
  out.oncancel = () => box.remove()
}

export function Escritorio({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    loadComponent()
    // Se descodifica ahora, no en mitad de la transición.
    const prefetch = new Image()
    prefetch.src = BRIDGE
    void prefetch.decode().catch(() => {})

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
