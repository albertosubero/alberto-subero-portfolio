// Acto 5: el stack del CV agrupado en estanterías (todo sale de profile.skills y extraSkills).

import type { Phrase } from '../i18n'

export type Rack = { name: Phrase; items: string[] }

export const racks: Rack[] = [
  {
    name: { es: 'Núcleo Angular', en: 'Angular core' },
    items: ['Angular', 'TypeScript', 'JavaScript', 'RxJS', 'Angular Signals', 'NgRx'],
  },
  {
    name: { es: 'Interfaz y estilos', en: 'UI and styling' },
    items: ['HTML', 'CSS', 'Sass', 'Tailwind', 'Angular Material', 'PrimeNG', 'Bootstrap', 'Ant Design'],
  },
  {
    name: { es: 'Otros frameworks', en: 'Other frameworks' },
    items: ['React', 'Vue', 'Redux', 'Ionic', 'jQuery'],
  },
  {
    name: { es: 'Backend y datos', en: 'Backend and data' },
    items: ['Node.js', 'NestJS', 'Express', 'MongoDB', 'SQL', 'MySQL'],
  },
  {
    name: { es: 'Calidad', en: 'Quality' },
    items: ['Jasmine', 'Karma', 'Unit Testing', 'Prettier', 'Clean Code', 'Pixel Perfect'],
  },
  {
    name: { es: 'Flujo e IA', en: 'Workflow and AI' },
    items: ['Git', 'GitFlow', 'SCRUM', 'Claude Code', 'GitHub Copilot', 'Prompt Engineering'],
  },
]
