import { lazy, Suspense, useCallback, useEffect, useState } from 'react'

import { ClassicCV } from './acts/ClassicCV'
import { homeHref, isCvPath, langFromPath } from './i18n'
import { Ide } from './ide/Ide'

// La escena pesa mucho más que la web: su propio trozo, y solo cuando toca.
const Escritorio = lazy(() => import('./intro/Escritorio').then((m) => ({ default: m.Escritorio })))

type Stage = 'intro' | 'ide' | 'classic'

/** Se recuerda que ya la vio, para no repetírsela en cada visita. */
const SEEN = 'escritorio-visto'

/**
 * En un teléfono la escena ocupa un cuarto de la pantalla, sus figuras quedan
 * en zonas de 13 px que no se pueden tocar y se lleva 3,8 MB de datos. Ahí se
 * entra directo al editor; quien quiera verla igualmente tiene el botón.
 */
function isPhone() {
  return window.matchMedia('(max-width: 767px)').matches
}

function seenIntro() {
  try {
    return localStorage.getItem(SEEN) === '1'
  } catch {
    // Navegación privada o almacenamiento bloqueado: mejor pasar de largo.
    return true
  }
}

/**
 * #cv abre el CV clásico, la salida rápida para quien no venga del mundo del
 * desarrollo; #escritorio vuelve a la escena. Con cualquier otro hash se entra
 * al editor, y allí el hash dice qué archivo hay abierto. Sin hash, la escena
 * sale en la primera visita y después se entra directo al editor.
 */
function stageFromHash(): Stage {
  // El CV clásico es una página de verdad (/cv/ y /en/cv/), con su propio
  // título y su contenido indexable. #cv se mantiene por los enlaces viejos.
  if (isCvPath() || location.hash === '#cv') return 'classic'
  if (location.hash === '#escritorio') return 'intro'
  if (location.hash.length > 1) return 'ide'
  return seenIntro() || isPhone() ? 'ide' : 'intro'
}

export default function App() {
  const [stage, setStage] = useState<Stage>(stageFromHash)

  useEffect(() => {
    document.body.dataset.stage = stage
    // Por si el guion del HTML no la quitó: fuera de la escena no pinta nada.
    if (stage !== 'intro') document.getElementById('boot')?.remove()
  }, [stage])

  useEffect(() => {
    const onHash = () => setStage(stageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  /** Al final del zoom se entra en el monitor: ahí empieza el editor. */
  const enterEditor = useCallback(() => {
    try {
      localStorage.setItem(SEEN, '1')
    } catch { /* sin almacenamiento la escena volverá a salir: tampoco pasa nada */ }
    scrollTo(0, 0)
    if (location.hash === '#escritorio') history.replaceState(null, '', location.pathname)
    setStage('ide')
  }, [])

  if (stage === 'classic')
    return <ClassicCV onEditor={() => (location.href = `${homeHref(langFromPath())}#readme`)} />
  if (stage === 'intro')
    return (
      <Suspense fallback={null}>
        <Escritorio onDone={enterEditor} />
      </Suspense>
    )
  return <Ide />
}
