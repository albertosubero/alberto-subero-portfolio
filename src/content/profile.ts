// Fuente única del contenido del CV. Lo leen el editor, la terminal y el CV clásico.

import type { Phrase } from '../i18n'

/** Foto y encuadre. `crop` recorta; `focus` marca el óvalo de cara y hombros. */
type Box = { x: number; y: number; w: number; h: number }
export type Portrait = {
  src: string
  crop: Box
  focus: { x: number; y: number; rx: number; ry: number }
}

export type Project = {
  name: string
  summary: Phrase
  url: string | null
  color: string
  tags: string[]
}

export const profile = {
  name: 'Alberto Subero',
  role: 'Senior Frontend Developer',
  stack: 'Angular',
  email: 'avsg1991@gmail.com',
  available: true,
  cvUrl: '/assets/alberto-subero-senior-frontend-developer-angular-cv-es.pdf',
  linkedin: 'https://www.linkedin.com/in/albertosubero/',
  github: 'https://github.com/albertosubero',
  // Foto en /public. `crop` encuadra cara y hombros; `focus` es el óvalo que se conserva
  // (el fondo de fuera se funde). Con null, la lluvia dibuja el nombre y el retrato una silueta.
  portrait: {
    src: '/portrait.webp',
    crop: { x: 0.18, y: 0.21, w: 0.64, h: 0.53 },
    focus: { x: 0.5, y: 0.52, rx: 0.42, ry: 0.56 },
  } as Portrait | null,

  about: {
    es: 'Con más de 10 años de experiencia como Senior Frontend Developer, me he especializado en Angular y su ecosistema: arquitecturas escalables, liderazgo técnico y modernización de productos legacy para empresas B2B y B2C en Europa y Latinoamérica. Disfruto todo el proceso de creación de UIs, desde la primera lluvia de ideas, wireframes y maquetas hasta el producto final. Complemento mi stack con NestJS, SQL y herramientas de desarrollo asistido por IA como Claude Code y GitHub Copilot.',
    en: 'With 10+ years as a Senior Frontend Developer, I specialise in Angular and its ecosystem: scalable architectures, technical leadership and legacy product modernisation for B2B and B2C companies across Europe and Latin America. I enjoy the whole process of building UIs, from the first brainstorm, wireframes and mockups to the finished product. My stack also covers NestJS, SQL and AI-assisted development with Claude Code and GitHub Copilot.',
  } as Phrase,

  experience: [
    {
      role: { es: 'Senior Frontend Developer', en: 'Senior Frontend Developer' },
      company: 'Belender',
      place: { es: 'Remoto', en: 'Remote' },
      period: { es: 'Nov 2025 — actualmente', en: 'Nov 2025 — present' },
      summary: {
        es: 'Modernización de un producto legacy en Angular 14 con migración progresiva a Angular 17+, standalone components y control flow moderno. Estado reactivo con Signals, refactorización hacia servicios tipados y reutilizables, y suite de tests unitarios con Jasmine/Karma junto a ESLint y Prettier.',
        en: 'Modernising a legacy Angular 14 product with a progressive migration to Angular 17+, standalone components and the modern control flow. Reactive state with Signals, refactoring towards typed reusable services, and a unit test suite with Jasmine/Karma alongside ESLint and Prettier.',
      },
    },
    {
      role: { es: 'Frontend Lead', en: 'Frontend Lead' },
      company: 'Card Software',
      place: { es: 'Remoto', en: 'Remote' },
      period: { es: 'Feb 2025 — Oct 2025', en: 'Feb 2025 — Oct 2025' },
      summary: {
        es: 'Liderazgo del equipo frontend: code review y aprobación de Pull Requests, definición de la arquitectura e incorporación de nuevas tecnologías. Plataformas web SPA con Angular 18 y PrimeNG, y prototipos UI/UX junto al equipo de diseño.',
        en: 'Leading the frontend team: code review and pull request approval, defining the architecture and bringing in new technology. SPA web platforms with Angular 18 and PrimeNG, and UI/UX prototypes alongside the design team.',
      },
    },
    {
      role: { es: 'Senior Frontend Developer · Consultor', en: 'Senior Frontend Developer · Consultant' },
      company: 'Dondoctor',
      place: { es: 'Remoto', en: 'Remote' },
      period: { es: 'Dic 2023 — Feb 2025', en: 'Dec 2023 — Feb 2025' },
      summary: {
        es: 'Mantenimiento y desarrollo de nuevas vistas y features para las plataformas de la empresa. Desarrollo del nuevo agendador de citas médicas con Angular 18 y NgBootstrap, mejorando el rendimiento del producto final, y creación de la primera documentación del entorno de desarrollo.',
        en: 'Maintaining and building new views and features across the company platforms. Built the new medical appointment scheduler with Angular 18 and NgBootstrap, improving the performance of the final product, and wrote the first documentation for the development environment.',
      },
    },
    {
      role: { es: 'Angular Frontend Developer', en: 'Angular Frontend Developer' },
      company: 'Taclia',
      place: { es: 'Remoto', en: 'Remote' },
      period: { es: '2021 — 2023', en: '2021 — 2023' },
      summary: {
        es: 'Desarrollo de features, vistas y componentes reactivos con obtención de datos del API a través de servicios y controladores. Actualización de la UI y mejora del rendimiento de la plataforma, eliminando código duplicado mediante componentes reutilizables, con unit testing y pruebas en móvil y escritorio.',
        en: 'Building features, views and reactive components, fetching API data through services and controllers. Refreshed the UI and improved platform performance by removing duplicated code with reusable components, with unit testing and checks on mobile and desktop.',
      },
    },
    {
      role: { es: 'Líder Frontend', en: 'Frontend Lead' },
      company: '2Laabs Technologies',
      place: { es: 'Híbrido', en: 'Hybrid' },
      period: { es: '2018 — 2021', en: '2018 — 2021' },
      summary: {
        es: 'Liderar el equipo de desarrollo frontend implementando arquitecturas con las mejores tecnologías y prácticas del momento, adaptadas a las necesidades de cada cliente. Desarrollo de plataformas web SPA con Angular 2+, Angular Material y NodeJS para clientes locales e internacionales.',
        en: 'Leading the frontend team, implementing architectures with the best technology and practices available at the time, adapted to each client. SPA web platforms with Angular 2+, Angular Material and NodeJS for local and international clients.',
      },
    },
    {
      role: { es: 'Frontend Developer', en: 'Frontend Developer' },
      company: 'Icterus Technologies',
      place: { es: 'Caracas, Venezuela', en: 'Caracas, Venezuela' },
      period: { es: '2017 — 2018', en: '2017 — 2018' },
      summary: {
        es: 'Desarrollo de aplicaciones y plataformas web SPA con React, Firebase y React Native, junto a APIs con ASP.NET Core para clientes internacionales. Etapa de crecimiento aprendiendo nuevas tecnologías, arquitecturas y buenas prácticas de desarrollo.',
        en: 'Building SPA applications and web platforms with React, Firebase and React Native, plus APIs with ASP.NET Core for international clients. A growth stage learning new technology, architectures and good development practice.',
      },
    },
    {
      role: { es: 'Jr Frontend Developer', en: 'Jr Frontend Developer' },
      company: 'Oppous LLC',
      place: { es: 'Caracas, Venezuela', en: 'Caracas, Venezuela' },
      period: { es: '2015 — 2017', en: '2015 — 2017' },
      summary: {
        es: 'Desarrollo y mantenimiento de aplicaciones y páginas web dinámicas con AngularJS, JavaScript, Less y Angular Material, además de gestión de sitios en WordPress y Elementor. Primeros pasos en arquitectura de componentes y desarrollo frontend profesional.',
        en: 'Building and maintaining dynamic applications and web pages with AngularJS, JavaScript, Less and Angular Material, plus WordPress and Elementor sites. First steps into component architecture and professional frontend development.',
      },
    },
  ],

  projects: [
    {
      name: 'Taclia',
      summary: {
        es: 'Herramienta digital para gestionar un negocio desde un solo lugar: facturas, presupuestos, control horario, tareas, booking y más.',
        en: 'A digital tool to run a business from one place: invoices, quotes, time tracking, tasks, booking and more.',
      },
      url: 'https://www.taclia.com/',
      color: '#7269ff',
      tags: ['TypeScript', 'Angular', 'RxJS', 'Angular Material', 'NestJS', 'MongoDB', 'Sass'],
    },
    {
      name: 'Dondoctor',
      summary: {
        es: 'Sistema de agendamiento online para IPS, centros médicos, clínicas, hospitales y torres médicas, que permite al paciente autogestionar sus citas a través de la web.',
        en: 'Online scheduling for health providers, clinics and hospitals, letting patients book and manage their own appointments on the web.',
      },
      url: 'https://www.youtube.com/watch?v=77gHzX4flsM',
      color: '#63cbb2',
      tags: ['JavaScript', 'Vue', 'React', 'Bootstrap', 'Sass', 'Azure SQL'],
    },
    {
      name: 'Playfan',
      summary: {
        es: 'App creada por un equipo venezolano que conecta a las personas a través de vídeos de 15 segundos en los que indican sus gustos mediante palabras clave.',
        en: 'An app built by a Venezuelan team that connects people through 15-second videos where they share their interests as keywords.',
      },
      url: 'https://apkpure.com/playfan-%E2%80%93-chat-and-meet-people/com.oppous.playfan',
      color: '#ff6969',
      tags: ['JavaScript', 'AngularJS', 'Bootstrap', 'CSS'],
    },
    {
      name: 'Oppous',
      summary: {
        es: 'Red social venezolana con dos perfiles: LIFE, para el entretenimiento, y WORK, con herramientas para crear proyectos personales o empresariales y dar a conocer productos, ideas y servicios.',
        en: 'A Venezuelan social network with two profiles: LIFE for entertainment and WORK, with tools to build personal or business projects and promote products, ideas and services.',
      },
      url: 'https://www.con-cafe.com/2013/12/13/oppous-la-nueva-generacion-en-las-redes-sociales/',
      color: '#4581f9',
      tags: ['JavaScript', 'AngularJS', 'Bootstrap', 'CSS'],
    },
  ] satisfies Project[],

  skills: [
    'Angular', 'TypeScript', 'JavaScript', 'RxJS', 'Ionic', 'React', 'Vue', 'Redux', 'jQuery',
    'HTML', 'CSS', 'Sass', 'Tailwind', 'Angular Material', 'Bootstrap', 'Node.js', 'NestJS',
    'Express', 'MongoDB', 'SQL', 'MySQL', 'Jasmine', 'Karma', 'Git',
  ],
  extraSkills: {
    es: 'Angular Signals, NgRx, PrimeNG, Ant Design, Prettier, Unit Testing, Clean Code, MVC, OOP, Pixel Perfect, GitFlow, SCRUM y desarrollo asistido por IA con Claude Code, GitHub Copilot y Prompt Engineering.',
    en: 'Angular Signals, NgRx, PrimeNG, Ant Design, Prettier, unit testing, clean code, MVC, OOP, pixel perfect, GitFlow, SCRUM, and AI-assisted development with Claude Code, GitHub Copilot and prompt engineering.',
  } as Phrase,

  education: [
    { title: { es: 'Diplomado de Programación', en: 'Programming Diploma' }, school: 'Instituto de Nuevas Tecnologías Uneweb' },
    { title: { es: 'Programación Web Full Stack', en: 'Full Stack Web Development' }, school: 'Acamica University' },
  ],
}
