import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LangProvider, langFromPath, redirectOnFirstVisit } from './i18n'

// La historia siempre empieza desde arriba
history.scrollRestoration = 'manual'

const lang = langFromPath()

// Primera visita sin preferencia guardada: si el navegador va en el otro idioma,
// se cambia de página antes de montar nada (así no se ve el idioma equivocado).
redirectOnFirstVisit(lang)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider lang={lang}>
      <App />
    </LangProvider>
  </StrictMode>,
)
