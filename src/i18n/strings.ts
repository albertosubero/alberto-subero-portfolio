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

  // ---- Acto 1: lluvia ----
  act1: {
    willMutate: { es: 'va a mutar.', en: 'is going to mutate.' },
    kicker: { es: '// experiencia', en: '// experience' },
    notMagic: { es: 'No es magia.', en: 'It is not magic.' },
    isCode: { es: 'Es código.', en: 'It is code.' },
    years: { es: '+10 años', en: '+10 years' },
    body: {
      es: 'convirtiendo código legacy en producto moderno, para equipos B2B y B2C de Europa y Latinoamérica.',
      en: 'turning legacy code into modern product, for B2B and B2C teams across Europe and Latin America.',
    },
    nextKicker: { es: '// acto 02 · evolución', en: '// act 02 · evolution' },
    theCode: { es: 'El código', en: 'The code' },
    scrollHint: { es: 'Baja por la madriguera', en: 'Down the rabbit hole' },
  },

  // ---- Acto 2: evolución ----
  act2: {
    running: { es: 'Ejecutando…', en: 'Running…' },
    kicker: { es: '// acto 02 · evolución', en: '// act 02 · evolution' },
    evolves: { es: 'evoluciona.', en: 'evolves.' },
    intro: {
      es: 'He visto cambiar el frontend varias veces. Actualiza este componente a través de tres épocas: mantén pulsado el botón.',
      en: 'I have watched the frontend change more than once. Upgrade this component through three eras: hold the button down.',
    },
    eras: { es: 'Épocas', en: 'Eras' },
    holdJquery: { es: 'Mantén pulsado · migrar a AngularJS', en: 'Hold · migrate to AngularJS' },
    holdUpdate: { es: 'Mantén pulsado · ng update', en: 'Hold · ng update' },
    holdRetry: { es: 'Mantén pulsado · refactorizar y reintentar', en: 'Hold · refactor and retry' },
    compiled: { es: '✔ Compilado sin errores', en: '✔ Compiled with no errors' },
    done: {
      es: 'Eso es lo que hago: modernizar productos legacy paso a paso, sin parar producción.',
      en: 'That is what I do: modernise legacy products step by step, without stopping production.',
    },
    reset: { es: 'Reiniciar', en: 'Reset' },
    cannotUpdate: {
      es: 'AngularJS no se actualiza con un comando: hay que migrarlo.',
      en: 'AngularJS does not update with one command: it has to be migrated.',
    },
    nextKicker: { es: '// acto 03 · el construct ↓', en: '// act 03 · the construct ↓' },
  },

  // ---- Acto 3: construct ----
  act3: {
    label: { es: '(03) sobre mí', en: '(03) about me' },
    booting: { es: '> cargando el construct…', en: '> loading the construct…' },
    hi: { es: 'Hola,', en: 'Hi,' },
    remote: { es: 'europa & latam · remoto', en: 'europe & latam · remote' },
    iAm: { es: 'soy Alberto —', en: "I'm Alberto —" },
    fromWireframe: { es: 'Del wireframe', en: 'From wireframe' },
    toProduct: { es: 'al producto', en: 'to finished' },
    finalWord: { es: 'final.', en: 'product.' },
    portraitAlt: { es: 'Retrato de {name} formado por ceros y unos', en: 'Portrait of {name} made of zeros and ones' },
    seniorLine: { es: 'senior · {stack} · +10 años', en: 'senior · {stack} · +10 years' },
    lead: {
      es: 'Más de 10 años como Senior Frontend Developer, especializado en Angular y su ecosistema: arquitecturas escalables, liderazgo técnico y modernización de productos legacy.',
      en: '10+ years as a Senior Frontend Developer, specialising in Angular and its ecosystem: scalable architectures, technical leadership and legacy product modernisation.',
    },
    body: {
      es: 'Para empresas B2B y B2C en Europa y Latinoamérica. Disfruto todo el proceso de creación de UIs, desde la primera lluvia de ideas, wireframes y maquetas hasta el producto final. Complemento mi stack con NestJS, SQL y desarrollo asistido por IA con Claude Code y GitHub Copilot.',
      en: 'For B2B and B2C companies across Europe and Latin America. I enjoy the whole process of building UIs, from the first brainstorm, wireframes and mockups to the finished product. My stack also covers NestJS, SQL and AI-assisted development with Claude Code and GitHub Copilot.',
    },
    headline: { es: 'Del wireframe al producto final.', en: 'From wireframe to finished product.' },
    hoverHint: { es: '// pasa el cursor (o toca) para ver el código', en: '// hover (or tap) to see the code' },
    years: { es: '10 años', en: '10 years' },
    available: { es: 'Disponible para trabajar', en: 'Available for work' },
    downloadCv: { es: 'Descargar CV', en: 'Download CV' },
    nextKicker: { es: '// acto 04 · en cifras ↓', en: '// act 04 · by the numbers ↓' },
  },

  // ---- Acto 4: cifras ----
  act4: {
    kicker: { es: '// acto 04 · compilado desde el cv', en: '// act 04 · compiled from the cv' },
    titleTop: { es: 'En', en: 'By the' },
    titleBottom: { es: 'cifras.', en: 'numbers.' },
    binaryHint: { es: 'Todo empieza en binario', en: 'It all starts in binary' },
    partial: { es: 'Los números cuentan una parte.', en: 'The numbers tell part of it.' },
    rest: { es: 'El resto está en el código.', en: 'The rest is in the code.' },
    nextKicker: { es: '// acto 05 · el arsenal ↓', en: '// act 05 · the arsenal ↓' },
  },

  // ---- Acto 5: stack ----
  act5: {
    kicker: { es: '// acto 05 · el arsenal', en: '// act 05 · the arsenal' },
    question: { es: '¿Qué necesitas?', en: 'What do you need?' },
    everyTool: { es: 'Cada herramienta,', en: 'Every tool,' },
    inItsPlace: { es: 'en su sitio.', en: 'in its place.' },
    technology: { es: 'Tecnología.', en: 'Technology.' },
    plenty: { es: 'Mucha tecnología.', en: 'Plenty of it.' },
    nextKicker: { es: '// acto 06 · bullet time ↓', en: '// act 06 · bullet time ↓' },
  },

  // ---- Acto 6: bullet time ----
  act6: {
    jumpTo: { es: 'Ir a', en: 'Jump to' },
    stage: { es: 'etapa', en: 'stage' },
    roles: { es: 'puestos', en: 'roles' },
    showDetail: { es: 'Ver detalle', en: 'Show detail' },
    kicker: { es: '// acto 06 · bullet time', en: '// act 06 · bullet time' },
    timeSpeed: { es: 'velocidad del tiempo', en: 'time speed' },
    experience: { es: 'Experiencia', en: 'Experience' },
    slowMotion: { es: 'a cámara lenta.', en: 'in slow motion.' },
    hint: {
      es: 'Cuanto más rápido haces scroll, más rápido corre el tiempo.',
      en: 'The faster you scroll, the faster time runs.',
    },
    nextKicker: { es: '// acto 07 · el túnel ↓', en: '// act 07 · the tunnel ↓' },
  },

  // ---- Acto 7: túnel de proyectos ----
  act7: {
    viewProject: { es: 'Ver proyecto', en: 'View project' },
    kicker: { es: '// acto 07 · proyectos', en: '// act 07 · projects' },
    nextKicker: { es: '// acto 08 · la salida ↓', en: '// act 08 · the exit ↓' },
  },

  // ---- Acto 8: salida ----
  act8: {
    kicker: { es: '// acto 08 · la salida', en: '// act 08 · the exit' },
    closing1: { es: 'Si has llegado hasta aquí, ya sabes cómo trabajo.', en: 'If you made it this far, you know how I work.' },
    closing2: { es: 'Ahora cuéntame qué necesitas.', en: 'Now tell me what you need.' },
    greeting: { es: 'Hola. Soy Alberto.', en: 'Hi. I am Alberto.' },
    thereIsCall: { es: 'Hay una llamada', en: 'There is a call' },
    answer: { es: 'Contestar', en: 'Answer' },
    replay: { es: 'Ver la historia otra vez ↺', en: 'Watch the story again ↺' },
    visitor: { es: 'un visitante', en: 'a visitor' },
    nameLabel: { es: 'Nombre', en: 'Name' },
    /** {name} se sustituye por lo que escriba quien rellena el formulario. */
    mailSubject: {
      es: 'Propuesta de {name} desde albertosubero.dev',
      en: 'Project enquiry from {name} via albertosubero.dev',
    },
    forYou: { es: 'para ti.', en: 'for you.' },
    taskLabel: { es: '¿Cuál es la tarea?', en: 'What is the job?' },
    taskPlaceholder: { es: 'Qué necesitas y para cuándo', en: 'What you need and by when' },
    send: { es: 'Enviar el brief →', en: 'Send the brief →' },
    sending: { es: 'Enviando…', en: 'Sending…' },
    sent: { es: 'Recibido. Te respondo en menos de 48 h.', en: 'Got it. I will reply within 48 h.' },
    failed: { es: 'No se pudo enviar. Escríbeme a {email}.', en: 'Could not send. Email me at {email}.' },
    needLabel: { es: '¿Qué necesitas?', en: 'What do you need?' },
    needWeb3d: { es: 'Web 3D / landing', en: '3D site / landing' },
    needFrontend: { es: 'Frontend / Angular', en: 'Frontend / Angular' },
    needConsulting: { es: 'Consultoría', en: 'Consulting' },
    needOther: { es: 'Otro', en: 'Other' },
    emailLabel: { es: 'Tu email', en: 'Your email' },
    phoneLabel: { es: 'Teléfono (opcional)', en: 'Phone (optional)' },
    orWrite: { es: 'o escríbeme a', en: 'or email me at' },
    mailNoteFallback: { es: 'Se abrirá tu cliente de correo con el mensaje listo.', en: 'Your mail client will open with the message ready.' },
    mailNote: {
      es: 'Respondo en menos de 48 h.',
      en: 'I reply within 48 h.',
    },
    classicCv: { es: 'CV clásico', en: 'Classic CV' },
    bluePill: { es: 'la pastilla azul', en: 'the blue pill' },
    builtWith: {
      es: 'Hecho con React, Three.js y Framer Motion',
      en: 'Built with React, three.js and Framer Motion',
    },
  },

  // ---- CV clásico ----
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

  // ---- Varios ----
  misc: {
    oneError: { es: '✖ 1 error', en: '✖ 1 error' },
    noErrors: { es: '✔ 0 errores', en: '✔ 0 errors' },
    compiling: { es: 'compilando…', en: 'compiling…' },
    ready: { es: 'listo', en: 'ready' },
    moment: { es: 'MOMENTO', en: 'MOMENT' },
    phoneOff: { es: 'Teléfono descolgado', en: 'Phone off the hook' },
    phoneRinging: { es: 'Teléfono sonando', en: 'Phone ringing' },
  },
} as const
