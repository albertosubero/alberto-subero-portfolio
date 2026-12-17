import type { Phrase } from './index'

/** Toda la copy visible, en los dos idiomas, agrupada por acto. */
export const T = {
  // ---- Intro y elección ----
  intro: {
    lines: [
      { es: 'Despierta…', en: 'Wake up…' },
      { es: 'Llevas toda la vida mirando interfaces.', en: 'You have spent your whole life looking at interfaces.' },
      { es: '¿Nunca has querido ver el código que hay detrás?', en: 'Never wanted to see the code behind them?' },
      { es: 'Sigue al conejo blanco.', en: 'Follow the white rabbit.' },
    ] as Phrase[],
    aria: { es: 'Introducción', en: 'Introduction' },
    secure: { es: 'conexión segura', en: 'secure connection' },
    skipHint: { es: '[ clic o cualquier tecla para saltar ]', en: '[ click or any key to skip ]' },
    chooseHint: { es: '[ elige con cuidado ]', en: '[ choose carefully ]' },
    redTitle: { es: 'Pastilla roja', en: 'Red pill' },
    blueTitle: { es: 'Pastilla azul', en: 'Blue pill' },
    redCaption: {
      es: 'Entra en la experiencia.\nTe enseño hasta dónde llega.',
      en: 'Enter the experience.\nI will show you how far it goes.',
    },
    blueCaption: { es: 'CV clásico, rápido y sin efectos.', en: 'Classic CV. Fast, no effects.' },
  },

  // ---- HUD común ----
  hud: {
    skipToCv: { es: 'Saltar a CV clásico →', en: 'Skip to classic CV →' },
    langLabel: { es: 'Idioma', en: 'Language' },
  },

  cv: {
    available: { es: 'Disponible para trabajar', en: 'Available for work' },
    about: { es: 'Sobre mí', en: 'About me' },
    experience: { es: 'Experiencia', en: 'Experience' },
    projects: { es: 'Proyectos', en: 'Projects' },
    technologies: { es: 'Tecnologías', en: 'Technologies' },
    education: { es: 'Formación', en: 'Education' },
    downloadCv: { es: 'Descargar CV', en: 'Download CV' },
    also: { es: 'También: ', en: 'Also: ' },
    backToMatrix: {
      es: '¿Has cambiado de opinión? Toma la pastilla roja',
      en: 'Changed your mind? Take the red pill',
    },
  },

} as const
