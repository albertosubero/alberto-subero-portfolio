import { lazy, Suspense, useEffect, useState } from 'react'
import { ClassicCV } from './acts/ClassicCV'

// La intro vive dentro de un CRT 3D: va en su propio chunk, como el sitio
const Act0Scene = lazy(() => import('./acts/Act0Scene').then((m) => ({ default: m.Act0Scene })))

// El sitio entero (incluida la terminal) se descarga al elegir la pastilla roja
const loadSite = () => import('./site/Home')
const Home = lazy(() => loadSite().then((m) => ({ default: m.Home })))

type Stage = 'intro' | 'site' | 'classic'

// #cv entra directo al CV clásico, que es el enlace para reclutadores. Con
// cualquier otro hash se entra al sitio sin pasar por la intro: así funcionan
// tanto las direcciones viejas (#matrix, #ai) como un enlace guardado a
// #contacto, que si no aterrizaba en la pantalla de las píldoras.
function stageFromHash(): Stage {
  const hash = location.hash
  if (hash === '#cv') return 'classic'
  return hash.length > 1 ? 'site' : 'intro'
}

export default function App() {
  const [stage, setStage] = useState<Stage>(stageFromHash)

  useEffect(() => {
    document.body.dataset.stage = stage
    // Dentro del sitio el hash lo manda el ancla que esté mirando el visitante,
    // así que solo se fuerza al entrar, no en cada scroll.
    if (stage === 'site') return
    const hash = stage === 'classic' ? '#cv' : ''
    if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname)
  }, [stage])

  useEffect(() => {
    const onHash = () => setStage(stageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (stage === 'classic') return <ClassicCV onMatrix={() => setStage('site')} />
  if (stage === 'site')
    return (
      <Suspense fallback={null}>
        <Home onClassic={() => setStage('classic')} onRestart={() => setStage('intro')} />
      </Suspense>
    )
  return (
    <Suspense fallback={null}>
      <Act0Scene onReady={loadSite} onChoose={(c) => setStage(c === 'red' ? 'site' : 'classic')} />
    </Suspense>
  )
}
