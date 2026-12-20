import { lazy, Suspense, useCallback, useEffect, useState } from 'react'

import { ClassicCV } from './acts/ClassicCV'
import { Ide } from './ide/Ide'

// La escena pesa mucho más que la web: va en su propio trozo y solo se
// descarga cuando toca enseñarla.
const Desk = lazy(() => import('./intro/Desk').then((m) => ({ default: m.Desk })))

type Stage = 'intro' | 'ide' | 'classic'

/** Se recuerda que ya vio la escena, para no repetírsela en cada visita. */
const SEEN = 'escritorio-visto'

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
 * desarrollo. Con cualquier otro hash se entra directo al editor, y allí el
 * hash dice qué archivo hay abierto. La escena solo sale al entrar en seco,
 * sin hash, y únicamente la primera vez.
 */
function stageFromHash(): Stage {
  if (location.hash === '#cv') return 'classic'
  // Se recuerda que ya la vio, así que hace falta una puerta para volver.
  if (location.hash === '#escritorio') return 'intro'
  if (location.hash.length > 1) return 'ide'
  return seenIntro() ? 'ide' : 'intro'
}

export default function App() {
  const [stage, setStage] = useState<Stage>(stageFromHash)

  useEffect(() => {
    document.body.dataset.stage = stage
  }, [stage])

  useEffect(() => {
    const onHash = () => setStage(stageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const leaveIntro = useCallback(() => {
    try {
      localStorage.setItem(SEEN, '1')
    } catch { /* sin almacenamiento, la escena volverá a salir: tampoco pasa nada */ }
    scrollTo(0, 0)
    if (location.hash === '#escritorio') history.replaceState(null, '', location.pathname)
    setStage('ide')
  }, [])

  if (stage === 'classic') return <ClassicCV onEditor={() => (location.hash = '#readme')} />
  if (stage === 'intro')
    return (
      <Suspense fallback={null}>
        <Desk onDone={leaveIntro} />
      </Suspense>
    )
  return <Ide onClassic={() => (location.hash = '#cv')} />
}
