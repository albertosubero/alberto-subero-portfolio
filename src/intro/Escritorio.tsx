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

import { useLang, usePick, type Lang, type Phrase } from '../i18n'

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
/**
 * Los textos de la escena.
 *
 * El componente trae los suyos y solo deja cambiar el título por atributo,
 * pero su Shadow DOM es abierto, así que los demás se reescriben desde fuera
 * sin tocar su archivo. Los de serie —«Escritorio interactivo», «Entrar al
 * escritorio»— no dicen quién eres ni adónde lleva esto, y además son el
 * único encabezado de la página de entrada.
 */
const COPY: Record<string, Phrase> = {
  heading: {
    es: 'Alberto Subero — Senior Frontend Developer',
    en: 'Alberto Subero — Senior Frontend Developer',
  },
  enter: { es: 'Entrar', en: 'Enter' },
  hint: {
    es: 'Con sonido. Toca los objetos del escritorio.',
    en: 'With sound. Touch the objects on the desk.',
  },
  status: { es: 'Baja para entrar al editor', en: 'Scroll down to open the editor' },
  music: { es: 'Música en los auriculares', en: 'Music in the headphones' },
}

/** Los dos textos que el componente escribe solo en su línea de estado. */
const THEIRS = { hint: 'Haz clic en las figuras', music: 'Música en los audífonos' }

/** El objeto que enciende y apaga la música, por su nombre original. */
const PERSON = 'La persona (música on/off)'

/**
 * Deja la escena en silencio.
 *
 * El vídeo se pausa y se silencia, pero la música de los auriculares es un
 * `setInterval` dentro de su componente que nadie para: al irse al editor
 * seguía sonando. No se puede cancelar desde fuera, así que se apaga como lo
 * haría una persona, pulsando el objeto que la enciende.
 */
function hush(scene: HTMLElement, tr: (p: Phrase) => string) {
  const root = scene.shadowRoot
  if (!root) return

  const playing = root.querySelector('#status')?.textContent?.trim()
  const isPlaying = playing === THEIRS.music || playing === tr(COPY.music!)
  if (isPlaying) {
    const names = [PERSON, OBJECT_NAMES[PERSON]]
    const person = [...root.querySelectorAll('#hot button')].find((b) =>
      names.includes(b.getAttribute('aria-label') ?? ''),
    )
    ;(person as HTMLButtonElement | undefined)?.click()
  }

  const video = root.querySelector('video')
  if (video) {
    scene.dataset.muted = video.muted ? '1' : '0'
    video.muted = true
    video.pause()
  }
}

/** `Desliza hacia abajo`, que va suelto en su plantilla. */
const SCROLL_HINT: Phrase = { es: 'Desliza hacia abajo', en: 'Scroll down' }

/**
 * Los nombres de los objetos, que salen al pasar por encima y son también la
 * etiqueta que lee un lector de pantalla. Van en castellano dentro de su
 * lista, así que se traducen por el nombre original.
 */
const OBJECT_NAMES: Record<string, string> = {
  'Bloque de pregunta': 'Question block',
  Consola: 'Console',
  'Cráneo de T-rex': 'T-rex skull',
  'Figura de dinosaurio': 'Dinosaur figure',
  'Figura del fontanero': 'Plumber figure',
  'Figura del héroe con escudo': 'Hero with a shield',
  'La persona (música on/off)': 'The person (music on/off)',
  'Lámpara (encender/apagar)': 'Lamp (on/off)',
  'Lámpara de bloque': 'Block lamp',
  'Lámpara triangular': 'Triangle lamp',
  Monitor: 'Monitor',
  Planta: 'Plant',
  Pokéball: 'Catching ball',
  Póster: 'Poster',
  'Taza de café': 'Coffee mug',
  Ventana: 'Window',
}

/**
 * Reescribe los textos una vez el componente se ha construido. La línea de
 * estado la vuelve a pisar él al encender la música, así que se vigila y se
 * traduce cada vez.
 */
function dressUp(scene: HTMLElement, lang: Lang, tr: (p: Phrase) => string) {
  const root = scene.shadowRoot
  if (!root) return

  const enter = root.querySelector('#enter')
  if (enter) enter.textContent = tr(COPY.enter!)
  const hint = root.querySelector('#gate p')
  if (hint) hint.textContent = tr(COPY.hint!)

  // «Desliza hacia abajo»: el texto va suelto antes del <b> de la flecha.
  const scrollHint = root.querySelector('#hint')?.firstChild
  if (scrollHint && scrollHint.nodeType === Node.TEXT_NODE) {
    scrollHint.textContent = tr(SCROLL_HINT)
  }

  // Los nombres de los objetos: la etiqueta accesible de cada zona y el
  // rótulo que sale al pasar por encima, que lo escribe él en #tip.
  if (lang === 'en') {
    for (const button of root.querySelectorAll('#hot button')) {
      const name = button.getAttribute('aria-label')
      const english = name ? OBJECT_NAMES[name] : undefined
      if (english) button.setAttribute('aria-label', english)
    }
    // El rótulo lo escribe él desde su propia lista, así que se traduce cada
    // vez que cambia en lugar de una sola vez.
    const tip = root.querySelector('#tip')
    if (tip) {
      const translateTip = () => {
        const now = tip.textContent?.trim()
        const english = now ? OBJECT_NAMES[now] : undefined
        if (english && english !== now) tip.textContent = english
      }
      new MutationObserver(translateTip).observe(tip, { childList: true, characterData: true, subtree: true })
    }
  }

  const status = root.querySelector('#status')
  if (!status) return
  const translate = () => {
    const now = status.textContent?.trim()
    const mine = now === THEIRS.hint ? tr(COPY.status!) : now === THEIRS.music ? tr(COPY.music!) : null
    if (mine && mine !== now) status.textContent = mine
  }
  translate()
  new MutationObserver(translate).observe(status, { childList: true, characterData: true, subtree: true })
}

let instance: HTMLElement | null = null

function scenery(heading: string): HTMLElement {
  if (!instance) {
    instance = document.createElement('escritorio-interactivo')
    // Antes de engancharlo: el componente lee el atributo al construirse.
    instance.setAttribute('heading', heading)
  }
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
/** Lo que tarda en apagarse la pantalla. */
const TO_BLACK = 240
/** Lo que se queda a oscuras, para que el corte se lea como intencionado. */
const HOLD = 110
/** Lo que tarda en volver la luz, ya con el editor debajo. */
const FROM_BLACK = 300

/**
 * El relevo entre la escena y el editor: fundido a negro.
 *
 * No hace falta congelar nada. Se apaga la pantalla sobre la escena viva, se
 * cambia de pantalla con el negro al cien por cien —así el cambio ocurre sin
 * que se vea— y se vuelve a encender ya con el editor debajo.
 */
function handOff(started: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return started()

  const total = TO_BLACK + HOLD + FROM_BLACK
  const black = document.createElement('div')
  Object.assign(black.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '9999',
    background: '#000',
    opacity: '0',
    pointerEvents: 'none',
    willChange: 'opacity',
  })
  document.body.append(black)

  const fade = black.animate(
    [
      { opacity: 0, easing: 'ease-in' },
      { opacity: 1, offset: TO_BLACK / total, easing: 'linear' },
      { opacity: 1, offset: (TO_BLACK + HOLD) / total, easing: 'ease-out' },
      { opacity: 0 },
    ],
    { duration: total, fill: 'forwards' },
  )

  let handed = false
  const hand = () => {
    if (handed) return
    handed = true
    started()
  }
  // Se cambia de pantalla ya a oscuras. Se engancha a la animación, no a un
  // reloj aparte, para que no se adelante si el primer fotograma tarda.
  void fade.ready.then(() => window.setTimeout(hand, TO_BLACK + 30)).catch(hand)

  fade.onfinish = () => {
    hand()
    black.remove()
  }
  fade.oncancel = () => {
    hand()
    black.remove()
  }
}


export function Escritorio({ onDone }: { onDone: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const tr = usePick()
  const lang = useLang()

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    loadComponent()

    const scene = scenery(tr(COPY.heading!))
    host.append(scene)
    void customElements.whenDefined('escritorio-interactivo').then(() => dressUp(scene, lang, tr))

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
      const land = () => handOff(onDone)
      if (zoom) whenStill(zoom, land)
      else land()
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      // Se calla y se suelta, pero no se destruye: la instancia se guarda
      // para la próxima visita.
      hush(scene, tr)
      scene.remove()
    }
    // El idioma no cambia sin recargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone])

  return <div ref={hostRef} />
}
