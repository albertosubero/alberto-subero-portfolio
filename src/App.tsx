import { lazy, Suspense, useEffect, useState } from 'react'
import { ClassicCV } from './acts/ClassicCV'

// La intro vive dentro de un CRT 3D: va en su propio chunk, como la historia
const Act0Scene = lazy(() => import('./acts/Act0Scene').then((m) => ({ default: m.Act0Scene })))

// Three.js y el postprocesado solo se descargan para la pastilla roja
const loadStory = () => import('./acts/MatrixStory')

// La terminal se está probando en #ai; de momento no toca el recorrido.
const TerminalPage = lazy(() => import('./terminal/TerminalPage').then((m) => ({ default: m.TerminalPage })))
const MatrixStory = lazy(() => loadStory().then((m) => ({ default: m.MatrixStory })))

type Stage = 'intro' | 'matrix' | 'classic' | 'ai'

// #cv entra directo al CV clásico (enlace para reclutadores); #matrix salta la intro;
// #ai abre la terminal.
function stageFromHash(): Stage {
  if (location.hash === '#cv') return 'classic'
  if (location.hash === '#matrix') return 'matrix'
  if (location.hash === '#ai') return 'ai'
  return 'intro'
}

export default function App() {
  const [stage, setStage] = useState<Stage>(stageFromHash)

  useEffect(() => {
    document.body.dataset.stage = stage
    const hash = stage === 'classic' ? '#cv' : stage === 'matrix' ? '#matrix' : stage === 'ai' ? '#ai' : ''
    if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname)
  }, [stage])

  useEffect(() => {
    const onHash = () => setStage(stageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (stage === 'classic') return <ClassicCV onMatrix={() => setStage('matrix')} />
  if (stage === 'ai')
    return (
      <Suspense fallback={null}>
        <TerminalPage onStory={() => setStage('matrix')} onClassic={() => setStage('classic')} />
      </Suspense>
    )
  if (stage === 'matrix')
    return (
      <Suspense fallback={null}>
        <MatrixStory onClassic={() => setStage('classic')} onRestart={() => setStage('intro')} />
      </Suspense>
    )
  return (
    <Suspense fallback={null}>
      <Act0Scene
        onReady={loadStory}
        onChoose={(c) => setStage(c === 'red' ? 'matrix' : 'classic')}
      />
    </Suspense>
  )
}
