/**
 * El estado de la música de la escena, compartido con el editor.
 *
 * La música vive dentro del componente del escritorio, en un temporizador que
 * no se puede tocar desde fuera. Esto es solo el puente: la escena avisa de si
 * está sonando y deja aquí la forma de apagarla, y el editor lo consulta para
 * ofrecer el botón de silencio.
 *
 * Va en su propio archivo, diminuto, para que el editor no arrastre el módulo
 * de la escena, que se descarga aparte.
 */

type Listener = () => void

let playing = false
let stopper: (() => void) | null = null
const listeners = new Set<Listener>()

/** La escena avisa cuando la música arranca o se para. */
export function setMusicPlaying(on: boolean) {
  if (on === playing) return
  playing = on
  for (const listener of listeners) listener()
}

/** La escena deja aquí cómo apagarla. */
export function setMusicStopper(stop: (() => void) | null) {
  stopper = stop
}

export function stopMusic() {
  stopper?.()
}

export function isMusicPlaying() {
  return playing
}

export function subscribeMusic(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
