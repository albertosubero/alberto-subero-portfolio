/**
 * El editor.
 *
 * Cuatro piezas y ninguna más: pestañas arriba, el archivo abierto en medio,
 * el panel de terminal abajo y la barra de estado. Sin barra lateral, sin
 * árbol de archivos y sin minimapa, que es lo que roba pantalla y lo que no
 * cabe en un móvil.
 *
 * Con pestañas el scroll deja de ser un problema: cada archivo es su propia
 * vista y el visitante elige, en lugar de atravesarlo todo.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react'

import { profile } from '../content/profile'
import { cvHref, hrefForLang, rememberPreference, useLang, usePick } from '../i18n'
import { isMusicPlaying, stopMusic, subscribeMusic } from '../intro/music'
import { Terminal } from '../terminal/Terminal'
import { Contacto } from './Contacto'
import { Experiencia } from './Experiencia'
import { Readme } from './Readme'
import { Stack } from './Stack'
import styles from './Ide.module.css'

import type { Lang } from '../i18n'

type File = {
  id: string
  name: string
  /** Color del punto de la extensión, como en el explorador del editor. */
  color: string
  lang: string
  render: ComponentType
}

const FILES: File[] = [
  { id: 'readme', name: 'README.md', color: '#519aba', lang: 'Markdown', render: Readme },
  { id: 'experiencia', name: 'experiencia.md', color: '#519aba', lang: 'Markdown', render: Experiencia },
  { id: 'stack', name: 'stack.ts', color: '#3178c6', lang: 'TypeScript', render: Stack },
  { id: 'contacto', name: 'contacto.tsx', color: '#61dafb', lang: 'TypeScript JSX', render: Contacto },
]

const T = {
  terminal: { es: 'Terminal', en: 'Terminal' },
  hide: { es: 'Ocultar', en: 'Hide' },
  show: { es: 'Mostrar', en: 'Show' },
  available: { es: 'Disponible', en: 'Available' },
  busy: { es: 'Ocupado', en: 'Busy' },
  classic: { es: 'CV clásico', en: 'Classic CV' },
  deskTab: { es: 'Abrir la escena del escritorio', en: 'Open the desk scene' },
  desk: { es: 'Escritorio', en: 'Desk' },
  music: { es: 'Música sonando · callar', en: 'Music playing · mute' },
  branch: { es: 'main', en: 'main' },
  langLabel: { es: 'Idioma', en: 'Language' },
}

/**
 * El archivo que pide el hash, o null si el hash no es de los suyos.
 *
 * Antes devolvía el primero para cualquier hash desconocido, y con eso el
 * editor se apropiaba de #escritorio: al pulsar el botón reescribía la
 * dirección a #readme y la escena no llegaba a abrirse.
 */
function fileFromHash(): string | null {
  if (typeof location === 'undefined') return null
  const id = location.hash.replace('#', '')
  return FILES.some((file) => file.id === id) ? id : null
}

export function Ide() {
  const tr = usePick()
  const lang = useLang()
  const [active, setActive] = useState(() => fileFromHash() ?? FILES[0]!.id)
  // En una pantalla estrecha la terminal se come el editor, así que empieza
  // plegada; en escritorio es justo lo que hay que enseñar.
  const [panel, setPanel] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 860)

  useEffect(() => {
    // Las direcciones que no son de un archivo las gestiona App: no se tocan.
    if (location.hash === '#escritorio' || location.hash === '#cv') return
    if (location.hash !== `#${active}`) history.replaceState(null, '', `#${active}`)
  }, [active])

  useEffect(() => {
    const onHash = () => {
      const id = fileFromHash()
      if (id) setActive(id)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // La música de la escena puede seguir sonando aquí; si suena, se ofrece
  // apagarla. El tercer argumento es para dibujar la página en el build,
  // donde no hay nada sonando.
  const music = useSyncExternalStore(subscribeMusic, isMusicPlaying, () => false)

  const file = FILES.find((item) => item.id === active) ?? FILES[0]!
  const editorRef = useRef<HTMLElement>(null)

  // Al cambiar de archivo se vuelve arriba: ahora los cuatro comparten el
  // mismo contenedor con scroll, así que no se reinicia solo.
  useEffect(() => {
    editorRef.current?.scrollTo(0, 0)
  }, [active])

  return (
    <div className={styles.app}>
      <div className={styles.tabbar}>
        <div className={styles.tabs} role="tablist">
          {FILES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={styles.tab}
              aria-selected={item.id === active}
              onClick={() => setActive(item.id)}
            >
              <span className={styles.dot} style={{ color: item.color }} aria-hidden />
              {item.name}
            </button>
          ))}
        </div>

        {/* No es un archivo del editor: abre la escena de entrada. Va aquí
            porque la fila de pestañas es lo primero que se mira. */}
        <button
          type="button"
          className={styles.tab}
          title={tr(T.deskTab)}
          onClick={() => { location.hash = '#escritorio' }}
        >
          <span className={styles.dot} style={{ color: '#b26bff' }} aria-hidden />
          escritorio.mp4
        </button>

        <span className={styles.spacer} />
        <div className={styles.langs} role="group" aria-label={tr(T.langLabel)}>
          {(['es', 'en'] as Lang[]).map((option) => (
            <a
              key={option}
              // El hash sale de la pestaña abierta, no de location.hash: ese lo
              // escribe un efecto despues de pintar, asi que al leerlo aqui va
              // un paso por detras y el enlace te devolvia siempre al README.
              href={hrefForLang(option, `#${active}`)}
              hrefLang={option}
              data-active={option === lang}
              aria-current={option === lang ? 'true' : undefined}
              // Sin esto la eleccion no queda guardada, y a quien tenga el
              // navegador en ingles el redirector de la portada lo devolvia a
              // /en/ en el acto: el boton ES no hacia nada.
              onClick={() => rememberPreference(option)}
            >
              {option.toUpperCase()}
            </a>
          ))}
        </div>
      </div>

      {/* Los cuatro archivos están en el documento y se ocultan los que no
          tocan. Rendrizar solo el abierto dejaba la web en 1.496 caracteres
          para un buscador: ni experiencia, ni stack, ni contacto. */}
      <main className={styles.editor} ref={editorRef}>
        {FILES.map((item) => (
          <div key={item.id} hidden={item.id !== active}>
            <item.render />
          </div>
        ))}
      </main>

      <section className={styles.panel}>
        <div className={styles.panelBar}>
          <span className={styles.panelTitle}>{tr(T.terminal)}</span>
          <button
            type="button"
            className={styles.panelToggle}
            onClick={() => setPanel((open) => !open)}
            aria-expanded={panel}
          >
            {panel ? `${tr(T.hide)} ⌄` : `${tr(T.show)} ⌃`}
          </button>
        </div>
        {panel && (
          <div className={styles.panelBody}>
            <Terminal bare theme="ide" />
          </div>
        )}
      </section>

      <footer className={styles.status}>
        <span>⎇ {tr(T.branch)}</span>
        <span className={styles.hideSmall}>{file.lang}</span>
        <span className={styles.right}>
          {music && (
            <button type="button" className={styles.playing} onClick={stopMusic}>
              <i aria-hidden /> {tr(T.music)}
            </button>
          )}
          <button type="button" onClick={() => { location.hash = '#escritorio' }}>
            {tr(T.desk)}
          </button>
          <a href={cvHref(lang)}>{tr(T.classic)}</a>
          <span className={profile.available ? styles.available : undefined}>
            {profile.available && <i aria-hidden />}
            {tr(profile.available ? T.available : T.busy)}
          </span>
        </span>
      </footer>
    </div>
  )
}
