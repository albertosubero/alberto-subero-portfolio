import { profile } from './profile'

import type { Phrase } from '../i18n'

export type Stat = { value: number; prefix?: string; label: Phrase; detail: Phrase }

// Solo cifras que salen del propio CV
export const stats: Stat[] = [
  {
    value: 10,
    prefix: '+',
    label: { es: 'años de experiencia', en: 'years of experience' },
    detail: { es: 'como desarrollador frontend', en: 'as a frontend developer' },
  },
  {
    value: profile.experience.length,
    label: { es: 'empresas', en: 'companies' },
    detail: { es: 'de Caracas a equipos 100% remotos', en: 'from Caracas to fully remote teams' },
  },
  {
    value: profile.projects.length,
    label: { es: 'productos destacados', en: 'flagship products' },
    detail: { es: 'de redes sociales a salud y gestión', en: 'from social networks to health and business tools' },
  },
  {
    value: profile.skills.length,
    label: { es: 'tecnologías en el stack', en: 'technologies in the stack' },
    detail: { es: 'de Angular y RxJS a NestJS y SQL', en: 'from Angular and RxJS to NestJS and SQL' },
  },
  {
    value: 2,
    label: { es: 'continentes', en: 'continents' },
    detail: { es: 'equipos en Europa y Latinoamérica', en: 'teams across Europe and Latin America' },
  },
]
