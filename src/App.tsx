import { useEffect, useState } from 'react'

import { ClassicCV } from './acts/ClassicCV'
import { Ide } from './ide/Ide'

type Stage = 'ide' | 'classic'

/**
 * #cv abre el CV clásico, que es la salida rápida para quien no venga del
 * mundo del desarrollo. Cualquier otra dirección entra al editor, y allí el
 * hash dice qué archivo hay abierto.
 */
function stageFromHash(): Stage {
  return location.hash === '#cv' ? 'classic' : 'ide'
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

  if (stage === 'classic') return <ClassicCV onEditor={() => (location.hash = '#readme')} />
  return <Ide onClassic={() => (location.hash = '#cv')} />
}
